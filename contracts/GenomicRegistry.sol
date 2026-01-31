// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "./KontourCoin.sol";

contract GenomicRegistry is Initializable, AccessControlUpgradeable, UUPSUpgradeable {
    bytes32 public constant DATA_OWNER_ROLE = keccak256("DATA_OWNER_ROLE");
    bytes32 public constant WORKER_ROLE = keccak256("WORKER_ROLE");
    bytes32 public constant AGI_ORACLE_ROLE = keccak256("AGI_ORACLE_ROLE");
    
    KontourCoin public token;
    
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
        string ipfsKeyHash;
    }
    
    struct PromptTemplate {
        string template;
        uint128 version;
        uint128 timestamp;
    }
    
    mapping(uint256 => GenomicData) public genomicDatasets;
    mapping(uint256 => mapping(uint256 => AccessRequest)) public accessRequests;
    mapping(string => PromptTemplate) public promptTemplates;
    uint256 public nextDataId;
    uint256 public nextRequestId;
    
    event DataRegistered(uint256 indexed dataId, address indexed owner, string ipfsHash);
    event AccessRequested(uint256 indexed dataId, uint256 indexed reqId, address indexed user);
    event AccessGranted(uint256 indexed dataId, uint256 indexed reqId, string ipfsKeyHash);
    event DataSummarized(uint256 indexed dataId, string summaryCid);
    event PromptTemplateUpdated(string indexed promptType, uint128 version, string template);
    
    function initialize(address admin, address tokenAddress) public initializer {
        __AccessControl_init();
        __UUPSUpgradeable_init();
        
        token = KontourCoin(tokenAddress);
        
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(AGI_ORACLE_ROLE, admin);
        
        nextDataId = 1;
        nextRequestId = 1;
        
        _setPromptTemplate("SUMMARIZATION", "Summarize this genomic dataset: {ipfsHash}", 1);
        _setPromptTemplate("ACCESS_ASSESSMENT", "Assess access request: {purpose}", 1);
    }
    
    function registerData(string calldata ipfsHash, uint128 price) external returns (uint256) {
        uint256 dataId = nextDataId++;
        
        genomicDatasets[dataId] = GenomicData({
            owner: msg.sender,
            ipfsHash: ipfsHash,
            price: price,
            accessCount: 0,
            active: true
        });
        
        _grantRole(DATA_OWNER_ROLE, msg.sender);
        
        emit DataRegistered(dataId, msg.sender, ipfsHash);
        return dataId;
    }
    
    function requestAccess(uint256 dataId) external returns (uint256) {
        require(genomicDatasets[dataId].active, "Dataset not active");
        require(token.transferFrom(msg.sender, address(this), genomicDatasets[dataId].price), "Token transfer failed");
        
        uint256 reqId = nextRequestId++;
        
        accessRequests[dataId][reqId] = AccessRequest({
            requester: msg.sender,
            timestamp: uint128(block.timestamp),
            granted: false,
            ipfsKeyHash: ""
        });
        
        emit AccessRequested(dataId, reqId, msg.sender);
        return reqId;
    }
    
    function grantAccess(uint256 dataId, uint256 reqId, string calldata ipfsKeyHash) external onlyRole(AGI_ORACLE_ROLE) {
        require(genomicDatasets[dataId].active, "Dataset not active");
        require(!accessRequests[dataId][reqId].granted, "Access already granted");
        
        accessRequests[dataId][reqId].granted = true;
        accessRequests[dataId][reqId].ipfsKeyHash = ipfsKeyHash;
        genomicDatasets[dataId].accessCount++;
        
        // Transfer tokens to dataset owner
        token.transfer(genomicDatasets[dataId].owner, genomicDatasets[dataId].price);
        
        emit AccessGranted(dataId, reqId, ipfsKeyHash);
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
    
    function _authorizeUpgrade(address newImplementation) internal override onlyRole(DEFAULT_ADMIN_ROLE) {}
}
