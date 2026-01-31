// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/security/PausableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/security/ReentrancyGuardUpgradeable.sol";

/**
 * @title EnhancedGenomicDataRegistry
 * @dev Upgradeable smart contract for registering and managing access to genomic datasets
 * with role-based access control and enhanced security features
 */
contract EnhancedGenomicDataRegistry is 
    Initializable, 
    UUPSUpgradeable, 
    AccessControlUpgradeable, 
    PausableUpgradeable,
    ReentrancyGuardUpgradeable 
{
    // Role definitions
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant DATA_OWNER_ROLE = keccak256("DATA_OWNER_ROLE");
    bytes32 public constant AGI_ORACLE_ROLE = keccak256("AGI_ORACLE_ROLE");
    bytes32 public constant WORKER_ROLE = keccak256("WORKER_ROLE");
    bytes32 public constant UPGRADER_ROLE = keccak256("UPGRADER_ROLE");

    // Optimized data structures
    struct Dataset {
        address owner;
        string ipfsHash;
        string metadata;
        uint128 price;
        uint64 timestamp;
        bool active;
    }

    struct AccessRequest {
        address requester;
        uint128 dataId;
        uint64 timestamp;
        bool granted;
        bool agiApproved;
    }

    struct PromptTemplate {
        string template;
        uint64 version;
        uint64 timestamp;
        bool active;
    }

    // State variables
    mapping(uint256 => Dataset) public datasets;
    mapping(uint256 => AccessRequest) public accessRequests;
    mapping(bytes32 => PromptTemplate) public promptTemplates;
    
    uint256 public datasetCount;
    uint256 public requestCount;
    
    // Constants for prompt types
    bytes32 public constant SUMMARIZATION_PROMPT = keccak256("SUMMARIZATION");
    bytes32 public constant RISK_ASSESSMENT_PROMPT = keccak256("RISK_ASSESSMENT");
    bytes32 public constant PIPELINE_SUGGESTION_PROMPT = keccak256("PIPELINE_SUGGESTION");

    // Events
    event DataRegistered(uint256 indexed dataId, address indexed owner, string ipfsHash);
    event AccessRequested(uint256 indexed dataId, uint256 indexed reqId, address indexed user);
    event AccessGranted(uint256 indexed dataId, uint256 indexed reqId, string ipfsEncKey);
    event BatchAccessGranted(uint256[] dataIds, uint256[] reqIds, string[] ipfsEncKeys);
    
    // AGI-specific events
    event DataSummarized(uint256 indexed dataId, string summaryCID, uint256 quantumSeed);
    event AccessApproved(uint256 indexed dataId, uint256 indexed reqId, string agiNoteCID, uint256 quantumSeed);
    event AccessDenied(uint256 indexed dataId, uint256 indexed reqId, string reason, uint256 quantumSeed);
    
    // Governance events
    event PromptTemplateUpdated(bytes32 indexed promptType, string template, uint64 version);
    event SystemConfigUpdated(string configName, string newValue);

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    /**
     * @dev Initialize the contract (replaces constructor in upgradeable contracts)
     */
    function initialize(address admin) public initializer {
        __AccessControl_init();
        __Pausable_init();
        __UUPSUpgradeable_init();
        __ReentrancyGuard_init();

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        _grantRole(UPGRADER_ROLE, admin);
        
        datasetCount = 0;
        requestCount = 0;
        
        // Initialize default prompt templates
        _setPromptTemplate(
            SUMMARIZATION_PROMPT, 
            "Summarize this genomic dataset stored at IPFS://{ipfsHash} owned by {owner}: outline coverage, species, file sizes, and potential applications. Keep your response under 500 words and focus on scientific relevance.",
            1
        );
        
        _setPromptTemplate(
            RISK_ASSESSMENT_PROMPT,
            "User {requester} requests access to genomic dataset (ID: {dataId}) owned by {owner} with metadata: {metadata}. The dataset is stored at IPFS://{ipfsHash}. Assess privacy/risk implications and propose whether to approve access. Consider genomic data sensitivity, potential re-identification risks, and ethical considerations. Conclude with either 'RECOMMENDATION: APPROVE' or 'RECOMMENDATION: DENY' followed by a brief justification.",
            1
        );
        
        _setPromptTemplate(
            PIPELINE_SUGGESTION_PROMPT,
            "For the genomic dataset at IPFS://{ipfsHash} with metadata {metadata}, suggest an optimal bioinformatics pipeline for analysis. Consider the data type, species, and potential research questions. Include recommended tools, parameters, and a step-by-step workflow.",
            1
        );
    }

    // Modifiers
    modifier onlyDataOwner(uint256 dataId) {
        require(
            datasets[dataId].owner == msg.sender || hasRole(ADMIN_ROLE, msg.sender),
            "Only data owner or admin can call this function"
        );
        _;
    }

    // Functions
    /**
     * @dev Register a new genomic dataset
     * @param ipfsHash IPFS hash of the encrypted dataset
     * @param metadata Additional metadata about the dataset
     * @param price Price in tokens to access this dataset
     */
    function registerData(
        string memory ipfsHash, 
        string memory metadata, 
        uint128 price
    ) 
        public 
        whenNotPaused 
        nonReentrant
        returns (uint256) 
    {
        // Auto-grant DATA_OWNER_ROLE to the caller if they don't have it yet
        if (!hasRole(DATA_OWNER_ROLE, msg.sender)) {
            _grantRole(DATA_OWNER_ROLE, msg.sender);
        }
        
        uint256 dataId = datasetCount++;
        
        datasets[dataId] = Dataset({
            owner: msg.sender,
            ipfsHash: ipfsHash,
            metadata: metadata,
            price: price,
            timestamp: uint64(block.timestamp),
            active: true
        });
        
        emit DataRegistered(dataId, msg.sender, ipfsHash);
        return dataId;
    }

    /**
     * @dev Request access to a dataset
     * @param dataId ID of the dataset to access
     */
    function requestAccess(uint256 dataId) 
        public 
        whenNotPaused 
        nonReentrant
        returns (uint256) 
    {
        require(dataId < datasetCount, "Dataset does not exist");
        require(datasets[dataId].active, "Dataset is not active");
        
        uint256 reqId = requestCount++;
        
        accessRequests[reqId] = AccessRequest({
            requester: msg.sender,
            dataId: uint128(dataId),
            timestamp: uint64(block.timestamp),
            granted: false,
            agiApproved: false
        });
        
        emit AccessRequested(dataId, reqId, msg.sender);
        return reqId;
    }

    /**
     * @dev AGI approves an access request (called by AGI Oracle)
     * @param dataId ID of the dataset
     * @param reqId ID of the access request
     * @param agiNoteCID IPFS CID of the AGI assessment note
     * @param quantumSeed Quantum random seed used for AGI decision
     */
    function approveAccess(
        uint256 dataId, 
        uint256 reqId, 
        string memory agiNoteCID,
        uint256 quantumSeed
    ) 
        public 
        whenNotPaused
        nonReentrant
    {
        require(hasRole(AGI_ORACLE_ROLE, msg.sender), "Only AGI Oracle can approve access");
        require(dataId < datasetCount, "Dataset does not exist");
        require(reqId < requestCount, "Request does not exist");
        require(accessRequests[reqId].dataId == dataId, "Request is not for this dataset");
        require(!accessRequests[reqId].granted, "Access already granted");
        
        accessRequests[reqId].agiApproved = true;
        
        emit AccessApproved(dataId, reqId, agiNoteCID, quantumSeed);
    }
    
    /**
     * @dev AGI denies an access request (called by AGI Oracle)
     * @param dataId ID of the dataset
     * @param reqId ID of the access request
     * @param reason Reason for denial
     * @param quantumSeed Quantum random seed used for AGI decision
     */
    function denyAccess(
        uint256 dataId, 
        uint256 reqId, 
        string memory reason,
        uint256 quantumSeed
    ) 
        public 
        whenNotPaused
        nonReentrant
    {
        require(hasRole(AGI_ORACLE_ROLE, msg.sender), "Only AGI Oracle can deny access");
        require(dataId < datasetCount, "Dataset does not exist");
        require(reqId < requestCount, "Request does not exist");
        require(accessRequests[reqId].dataId == dataId, "Request is not for this dataset");
        require(!accessRequests[reqId].granted, "Access already granted");
        
        accessRequests[reqId].agiApproved = false;
        
        emit AccessDenied(dataId, reqId, reason, quantumSeed);
    }

    /**
     * @dev Grant access to a dataset (called by data owner after AGI approval)
     * @param dataId ID of the dataset
     * @param reqId ID of the access request
     * @param ipfsEncKey IPFS CID of the encrypted symmetric key
     */
    function grantAccess(
        uint256 dataId, 
        uint256 reqId, 
        string memory ipfsEncKey
    ) 
        public 
        whenNotPaused
        nonReentrant
        onlyDataOwner(dataId)
        returns (bool) 
    {
        require(dataId < datasetCount, "Dataset does not exist");
        require(reqId < requestCount, "Request does not exist");
        require(accessRequests[reqId].dataId == dataId, "Request is not for this dataset");
        require(!accessRequests[reqId].granted, "Access already granted");
        require(accessRequests[reqId].agiApproved, "Access not approved by AGI");
        
        accessRequests[reqId].granted = true;
        
        emit AccessGranted(dataId, reqId, ipfsEncKey);
        return true;
    }
    
    /**
     * @dev Batch grant access to multiple datasets (gas optimization)
     * @param dataIds Array of dataset IDs
     * @param reqIds Array of request IDs
     * @param ipfsEncKeys Array of IPFS CIDs for encrypted symmetric keys
     */
    function batchGrantAccess(
        uint256[] memory dataIds,
        uint256[] memory reqIds,
        string[] memory ipfsEncKeys
    )
        public
        whenNotPaused
        nonReentrant
        returns (bool)
    {
        require(dataIds.length == reqIds.length, "Array lengths must match");
        require(reqIds.length == ipfsEncKeys.length, "Array lengths must match");
        
        for (uint256 i = 0; i < dataIds.length; i++) {
            uint256 dataId = dataIds[i];
            uint256 reqId = reqIds[i];
            
            require(datasets[dataId].owner == msg.sender || hasRole(ADMIN_ROLE, msg.sender), 
                "Only data owner or admin can grant access");
            require(dataId < datasetCount, "Dataset does not exist");
            require(reqId < requestCount, "Request does not exist");
            require(accessRequests[reqId].dataId == dataId, "Request is not for this dataset");
            require(!accessRequests[reqId].granted, "Access already granted");
            require(accessRequests[reqId].agiApproved, "Access not approved by AGI");
            
            accessRequests[reqId].granted = true;
        }
        
        emit BatchAccessGranted(dataIds, reqIds, ipfsEncKeys);
        return true;
    }

    /**
     * @dev Emit DataSummarized event (called by AGI Oracle)
     * @param dataId ID of the dataset
     * @param summaryCID IPFS CID of the AGI-generated summary
     * @param quantumSeed Quantum random seed used for summarization
     */
    function emitDataSummarized(
        uint256 dataId, 
        string memory summaryCID,
        uint256 quantumSeed
    ) 
        public 
        whenNotPaused
    {
        require(hasRole(AGI_ORACLE_ROLE, msg.sender), "Only AGI Oracle can emit summaries");
        require(dataId < datasetCount, "Dataset does not exist");
        emit DataSummarized(dataId, summaryCID, quantumSeed);
    }

    /**
     * @dev Update a prompt template (governance function)
     * @param promptType Type of prompt (e.g., SUMMARIZATION, RISK_ASSESSMENT)
     * @param template New template string with placeholders
     */
    function updatePromptTemplate(
        bytes32 promptType, 
        string memory template
    ) 
        public 
        onlyRole(ADMIN_ROLE) 
    {
        PromptTemplate storage prompt = promptTemplates[promptType];
        uint64 newVersion = prompt.version + 1;
        _setPromptTemplate(promptType, template, newVersion);
    }
    
    /**
     * @dev Internal function to set a prompt template
     */
    function _setPromptTemplate(
        bytes32 promptType,
        string memory template,
        uint64 version
    )
        internal
    {
        promptTemplates[promptType] = PromptTemplate({
            template: template,
            version: version,
            timestamp: uint64(block.timestamp),
            active: true
        });
        
        emit PromptTemplateUpdated(promptType, template, version);
    }

    /**
     * @dev Get a prompt template
     * @param promptType Type of prompt to retrieve
     */
    function getPromptTemplate(bytes32 promptType) 
        public 
        view 
        returns (string memory template, uint64 version) 
    {
        PromptTemplate storage prompt = promptTemplates[promptType];
        require(prompt.active, "Prompt template not active");
        return (prompt.template, prompt.version);
    }

    /**
     * @dev Update dataset price
     * @param dataId ID of the dataset
     * @param newPrice New price for the dataset
     */
    function updatePrice(uint256 dataId, uint128 newPrice) 
        public 
        onlyDataOwner(dataId) 
        whenNotPaused
    {
        datasets[dataId].price = newPrice;
    }

    /**
     * @dev Deactivate a dataset
     * @param dataId ID of the dataset
     */
    function deactivateDataset(uint256 dataId) 
        public 
        onlyDataOwner(dataId) 
        whenNotPaused
    {
        datasets[dataId].active = false;
    }

    /**
     * @dev Reactivate a dataset
     * @param dataId ID of the dataset
     */
    function reactivateDataset(uint256 dataId) 
        public 
        onlyDataOwner(dataId) 
        whenNotPaused
    {
        datasets[dataId].active = true;
    }
    
    /**
     * @dev Pause the contract (emergency function)
     */
    function pause() public onlyRole(ADMIN_ROLE) {
        _pause();
    }
    
    /**
     * @dev Unpause the contract
     */
    function unpause() public onlyRole(ADMIN_ROLE) {
        _unpause();
    }
    
    /**
     * @dev Function that should revert when msg.sender is not authorized to upgrade the contract
     */
    function _authorizeUpgrade(address) internal override onlyRole(UPGRADER_ROLE) {}
}