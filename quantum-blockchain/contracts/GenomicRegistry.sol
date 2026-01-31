// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";

/**
 * @title GenomicRegistry
 * @dev Upgradeable contract for genomic data registry with RBAC
 */
contract GenomicRegistry is Initializable, AccessControlUpgradeable, UUPSUpgradeable {
    bytes32 public constant DATA_OWNER_ROLE = keccak256("DATA_OWNER_ROLE");
    bytes32 public constant WORKER_ROLE = keccak256("WORKER_ROLE");
    bytes32 public constant AGI_ORACLE_ROLE = keccak256("AGI_ORACLE_ROLE");
    
    // Optimized storage packing
    struct GenomicData {
        address owner;
        string ipfsHash;
        uint128 price;
        uint128 accessCount;
        bool active;
    }
    
    struct AccessRequest {
        address requester;
        uint128 timestamp;
        bool granted;
    }
    
    struct PromptTemplate {
        string template;
        uint128 version;
        uint128 timestamp;
    }
    
    // State variables
    mapping(uint256 => GenomicData) public genomicDatasets;
    mapping(uint256 => mapping(uint256 => AccessRequest)) public accessRequests;
    mapping(string => PromptTemplate) public promptTemplates;
    uint256 public nextDataId;
    uint256 public nextRequestId;
    
    // Events
    event DataRegistered(uint256 indexed dataId, address indexed owner, string ipfsHash, string metadata);
    event AccessRequested(uint256 indexed dataId, uint256 indexed reqId, address indexed user, string purpose);
    event AccessApproved(uint256 indexed dataId, uint256 indexed reqId, string assessmentCid);
    event DataSummarized(uint256 indexed dataId, string summaryCid);
    event PromptTemplateUpdated(string indexed promptType, uint128 version, string template);
    
    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }
    
    function initialize(address admin) public initializer {
        __AccessControl_init();
        __UUPSUpgradeable_init();
        
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(AGI_ORACLE_ROLE, admin);
        
        nextDataId = 1;
        nextRequestId = 1;
        
        // Initialize default prompt templates
        _setPromptTemplate("SUMMARIZATION", "Summarize this genomic dataset stored at IPFS://{ipfsHash} owned by {owner}: outline coverage, species, file sizes, and potential applications.", 1);
        _setPromptTemplate("ACCESS_ASSESSMENT", "Assess the access request from {requester} for genomic dataset {dataId}. Consider the purpose: {purpose} and the dataset metadata: {metadata}. Conclude with RECOMMENDATION: APPROVE or RECOMMENDATION: DENY.", 1);
    }
    
    function registerData(string calldata ipfsHash, string calldata metadata, uint128 price) external returns (uint256) {
        uint256 dataId = nextDataId++;
        
        genomicDatasets[dataId] = GenomicData({
            owner: msg.sender,
            ipfsHash: ipfsHash,
            price: price,
            accessCount: 0,
            active: true
        });
        
        _grantRole(DATA_OWNER_ROLE, msg.sender);
        
        emit DataRegistered(dataId, msg.sender, ipfsHash, metadata);
        return dataId;
    }
    
    function requestAccess(uint256 dataId, string calldata purpose) external payable returns (uint256) {
        require(genomicDatasets[dataId].active, "Dataset not active");
        require(msg.value >= genomicDatasets[dataId].price, "Insufficient payment");
        
        uint256 reqId = nextRequestId++;
        
        accessRequests[dataId][reqId] = AccessRequest({
            requester: msg.sender,
            timestamp: uint128(block.timestamp),
            granted: false
        });
        
        emit AccessRequested(dataId, reqId, msg.sender, purpose);
        return reqId;
    }
    
    function grantAccess(uint256 dataId, uint256 reqId, string calldata assessmentCid) external onlyRole(AGI_ORACLE_ROLE) {
        require(genomicDatasets[dataId].active, "Dataset not active");
        require(!accessRequests[dataId][reqId].granted, "Access already granted");
        
        accessRequests[dataId][reqId].granted = true;
        genomicDatasets[dataId].accessCount++;
        
        emit AccessApproved(dataId, reqId, assessmentCid);
    }
    
    function batchGrantAccess(uint256[] calldata dataIds, uint256[] calldata reqIds, string[] calldata assessmentCids) external onlyRole(AGI_ORACLE_ROLE) {
        require(dataIds.length == reqIds.length && reqIds.length == assessmentCids.length, "Array length mismatch");
        
        for (uint i = 0; i < dataIds.length; i++) {
            require(genomicDatasets[dataIds[i]].active, "Dataset not active");
            require(!accessRequests[dataIds[i]][reqIds[i]].granted, "Access already granted");
            
            accessRequests[dataIds[i]][reqIds[i]].granted = true;
            genomicDatasets[dataIds[i]].accessCount++;
            
            emit AccessApproved(dataIds[i], reqIds[i], assessmentCids[i]);
        }
    }
    
    function emitDataSummarized(uint256 dataId, string calldata summaryCid) external onlyRole(WORKER_ROLE) {
        require(genomicDatasets[dataId].active, "Dataset not active");
        emit DataSummarized(dataId, summaryCid);
    }
    
    function setPromptTemplate(string calldata promptType, string calldata template) external onlyRole(DEFAULT_ADMIN_ROLE) {
        uint128 currentVersion = promptTemplates[promptType].version;
        _setPromptTemplate(promptType, template, currentVersion + 1);
    }
    
    function _setPromptTemplate(string memory promptType, string memory template, uint128 version) private {
        promptTemplates[promptType] = PromptTemplate({
            template: template,
            version: version,
            timestamp: uint128(block.timestamp)
        });
        
        emit PromptTemplateUpdated(promptType, version, template);
    }
    
    function getPromptTemplate(string calldata promptType) external view returns (string memory template, uint128 version) {
        PromptTemplate memory pt = promptTemplates[promptType];
        return (pt.template, pt.version);
    }
    
    function _authorizeUpgrade(address newImplementation) internal override onlyRole(DEFAULT_ADMIN_ROLE) {}
}
