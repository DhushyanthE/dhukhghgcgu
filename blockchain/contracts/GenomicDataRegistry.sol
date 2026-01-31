// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title GenomicDataRegistry
 * @dev Smart contract for registering and managing access to genomic datasets
 */
contract GenomicDataRegistry {
    // Data structures
    struct Dataset {
        address owner;
        string ipfsHash;
        string metadata;
        uint256 price;
        bool active;
        uint256 timestamp;
    }

    struct AccessRequest {
        address requester;
        uint256 dataId;
        bool granted;
        uint256 timestamp;
    }

    // State variables
    mapping(uint256 => Dataset) public datasets;
    mapping(uint256 => AccessRequest) public accessRequests;
    uint256 public datasetCount;
    uint256 public requestCount;
    address public owner;

    // Events
    event DataRegistered(uint256 indexed dataId, address indexed owner, string ipfsHash);
    event AccessRequested(uint256 indexed dataId, uint256 indexed reqId, address indexed user);
    event AccessGranted(uint256 indexed dataId, uint256 indexed reqId, string ipfsEncKey);
    
    // AGI-specific events
    event DataSummarized(uint256 indexed dataId, string summaryCID);
    event AccessApproved(uint256 indexed dataId, uint256 indexed reqId, string agiNoteCID);

    // Constructor
    constructor() {
        owner = msg.sender;
        datasetCount = 0;
        requestCount = 0;
    }

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier onlyDataOwner(uint256 dataId) {
        require(datasets[dataId].owner == msg.sender, "Only data owner can call this function");
        _;
    }

    // Functions
    /**
     * @dev Register a new genomic dataset
     * @param ipfsHash IPFS hash of the encrypted dataset
     * @param metadata Additional metadata about the dataset
     * @param price Price in tokens to access this dataset
     */
    function registerData(string memory ipfsHash, string memory metadata, uint256 price) public returns (uint256) {
        uint256 dataId = datasetCount++;
        
        datasets[dataId] = Dataset({
            owner: msg.sender,
            ipfsHash: ipfsHash,
            metadata: metadata,
            price: price,
            active: true,
            timestamp: block.timestamp
        });
        
        emit DataRegistered(dataId, msg.sender, ipfsHash);
        return dataId;
    }

    /**
     * @dev Request access to a dataset
     * @param dataId ID of the dataset to access
     */
    function requestAccess(uint256 dataId) public returns (uint256) {
        require(dataId < datasetCount, "Dataset does not exist");
        require(datasets[dataId].active, "Dataset is not active");
        
        uint256 reqId = requestCount++;
        
        accessRequests[reqId] = AccessRequest({
            requester: msg.sender,
            dataId: dataId,
            granted: false,
            timestamp: block.timestamp
        });
        
        emit AccessRequested(dataId, reqId, msg.sender);
        return reqId;
    }

    /**
     * @dev Grant access to a dataset (called by data owner or AGI Orchestrator)
     * @param dataId ID of the dataset
     * @param reqId ID of the access request
     * @param ipfsEncKey IPFS CID of the encrypted symmetric key
     */
    function grantAccess(uint256 dataId, uint256 reqId, string memory ipfsEncKey) public returns (bool) {
        require(dataId < datasetCount, "Dataset does not exist");
        require(reqId < requestCount, "Request does not exist");
        require(accessRequests[reqId].dataId == dataId, "Request is not for this dataset");
        require(!accessRequests[reqId].granted, "Access already granted");
        require(
            msg.sender == datasets[dataId].owner || msg.sender == owner,
            "Only data owner or contract owner can grant access"
        );
        
        accessRequests[reqId].granted = true;
        
        emit AccessGranted(dataId, reqId, ipfsEncKey);
        return true;
    }

    /**
     * @dev Emit DataSummarized event (called by AGI Orchestrator)
     * @param dataId ID of the dataset
     * @param summaryCID IPFS CID of the AGI-generated summary
     */
    function emitDataSummarized(uint256 dataId, string memory summaryCID) public onlyOwner {
        require(dataId < datasetCount, "Dataset does not exist");
        emit DataSummarized(dataId, summaryCID);
    }

    /**
     * @dev Emit AccessApproved event (called by AGI Orchestrator)
     * @param dataId ID of the dataset
     * @param reqId ID of the access request
     * @param agiNoteCID IPFS CID of the AGI assessment note
     */
    function emitAccessApproved(uint256 dataId, uint256 reqId, string memory agiNoteCID) public onlyOwner {
        require(dataId < datasetCount, "Dataset does not exist");
        require(reqId < requestCount, "Request does not exist");
        emit AccessApproved(dataId, reqId, agiNoteCID);
    }

    /**
     * @dev Update dataset price
     * @param dataId ID of the dataset
     * @param newPrice New price for the dataset
     */
    function updatePrice(uint256 dataId, uint256 newPrice) public onlyDataOwner(dataId) {
        datasets[dataId].price = newPrice;
    }

    /**
     * @dev Deactivate a dataset
     * @param dataId ID of the dataset
     */
    function deactivateDataset(uint256 dataId) public onlyDataOwner(dataId) {
        datasets[dataId].active = false;
    }

    /**
     * @dev Reactivate a dataset
     * @param dataId ID of the dataset
     */
    function reactivateDataset(uint256 dataId) public onlyDataOwner(dataId) {
        datasets[dataId].active = true;
    }
}// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title GenomicDataRegistry
 * @dev Smart contract for registering and managing access to genomic datasets
 */
contract GenomicDataRegistry {
    // Data structures
    struct Dataset {
        address owner;
        string ipfsHash;
        string metadata;
        uint256 price;
        bool active;
        uint256 timestamp;
    }

    struct AccessRequest {
        address requester;
        uint256 dataId;
        bool granted;
        uint256 timestamp;
    }

    // State variables
    mapping(uint256 => Dataset) public datasets;
    mapping(uint256 => AccessRequest) public accessRequests;
    uint256 public datasetCount;
    uint256 public requestCount;
    address public owner;

    // Events
    event DataRegistered(uint256 indexed dataId, address indexed owner, string ipfsHash);
    event AccessRequested(uint256 indexed dataId, uint256 indexed reqId, address indexed user);
    event AccessGranted(uint256 indexed dataId, uint256 indexed reqId, string ipfsEncKey);
    
    // AGI-specific events
    event DataSummarized(uint256 indexed dataId, string summaryCID);
    event AccessApproved(uint256 indexed dataId, uint256 indexed reqId, string agiNoteCID);

    // Constructor
    constructor() {
        owner = msg.sender;
        datasetCount = 0;
        requestCount = 0;
    }

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier onlyDataOwner(uint256 dataId) {
        require(datasets[dataId].owner == msg.sender, "Only data owner can call this function");
        _;
    }

    // Functions
    /**
     * @dev Register a new genomic dataset
     * @param ipfsHash IPFS hash of the encrypted dataset
     * @param metadata Additional metadata about the dataset
     * @param price Price in tokens to access this dataset
     */
    function registerData(string memory ipfsHash, string memory metadata, uint256 price) public returns (uint256) {
        uint256 dataId = datasetCount++;
        
        datasets[dataId] = Dataset({
            owner: msg.sender,
            ipfsHash: ipfsHash,
            metadata: metadata,
            price: price,
            active: true,
            timestamp: block.timestamp
        });
        
        emit DataRegistered(dataId, msg.sender, ipfsHash);
        return dataId;
    }

    /**
     * @dev Request access to a dataset
     * @param dataId ID of the dataset to access
     */
    function requestAccess(uint256 dataId) public returns (uint256) {
        require(dataId < datasetCount, "Dataset does not exist");
        require(datasets[dataId].active, "Dataset is not active");
        
        uint256 reqId = requestCount++;
        
        accessRequests[reqId] = AccessRequest({
            requester: msg.sender,
            dataId: dataId,
            granted: false,
            timestamp: block.timestamp
        });
        
        emit AccessRequested(dataId, reqId, msg.sender);
        return reqId;
    }

    /**
     * @dev Grant access to a dataset (called by data owner or AGI Orchestrator)
     * @param dataId ID of the dataset
     * @param reqId ID of the access request
     * @param ipfsEncKey IPFS CID of the encrypted symmetric key
     */
    function grantAccess(uint256 dataId, uint256 reqId, string memory ipfsEncKey) public returns (bool) {
        require(dataId < datasetCount, "Dataset does not exist");
        require(reqId < requestCount, "Request does not exist");
        require(accessRequests[reqId].dataId == dataId, "Request is not for this dataset");
        require(!accessRequests[reqId].granted, "Access already granted");
        require(
            msg.sender == datasets[dataId].owner || msg.sender == owner,
            "Only data owner or contract owner can grant access"
        );
        
        accessRequests[reqId].granted = true;
        
        emit AccessGranted(dataId, reqId, ipfsEncKey);
        return true;
    }

    /**
     * @dev Emit DataSummarized event (called by AGI Orchestrator)
     * @param dataId ID of the dataset
     * @param summaryCID IPFS CID of the AGI-generated summary
     */
    function emitDataSummarized(uint256 dataId, string memory summaryCID) public onlyOwner {
        require(dataId < datasetCount, "Dataset does not exist");
        emit DataSummarized(dataId, summaryCID);
    }

    /**
     * @dev Emit AccessApproved event (called by AGI Orchestrator)
     * @param dataId ID of the dataset
     * @param reqId ID of the access request
     * @param agiNoteCID IPFS CID of the AGI assessment note
     */
    function emitAccessApproved(uint256 dataId, uint256 reqId, string memory agiNoteCID) public onlyOwner {
        require(dataId < datasetCount, "Dataset does not exist");
        require(reqId < requestCount, "Request does not exist");
        emit AccessApproved(dataId, reqId, agiNoteCID);
    }

    /**
     * @dev Update dataset price
     * @param dataId ID of the dataset
     * @param newPrice New price for the dataset
     */
    function updatePrice(uint256 dataId, uint256 newPrice) public onlyDataOwner(dataId) {
        datasets[dataId].price = newPrice;
    }

    /**
     * @dev Deactivate a dataset
     * @param dataId ID of the dataset
     */
    function deactivateDataset(uint256 dataId) public onlyDataOwner(dataId) {
        datasets[dataId].active = false;
    }

    /**
     * @dev Reactivate a dataset
     * @param dataId ID of the dataset
     */
    function reactivateDataset(uint256 dataId) public onlyDataOwner(dataId) {
        datasets[dataId].active = true;
    }
}