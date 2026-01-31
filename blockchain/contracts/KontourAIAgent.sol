// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title KontourAIAgent
 * @dev Smart contract for AI agent interactions with blockchain
 * Enables AI agents to execute transactions, manage portfolios, and interact with DeFi protocols
 */
contract KontourAIAgent is Ownable, ReentrancyGuard, Pausable {
    
    // Events
    event AIAgentRegistered(address indexed agent, string agentId, string agentType);
    event AIDecisionExecuted(address indexed agent, string decisionId, uint256 amount, address target);
    event PortfolioRebalanced(address indexed agent, address[] tokens, uint256[] amounts);
    event CrossChainBridgeInitiated(address indexed agent, uint256 amount, string targetNetwork);
    event QuantumSecurityApplied(address indexed agent, bytes32 quantumHash);
    
    // Structs
    struct AIAgent {
        string agentId;
        string agentType;
        address agentAddress;
        uint256 totalTransactions;
        uint256 successfulTransactions;
        uint256 totalVolume;
        bool isActive;
        uint256 registeredAt;
    }
    
    struct AIDecision {
        string decisionId;
        address agent;
        string decisionType;
        uint256 confidence;
        uint256 riskScore;
        bytes32 dataHash;
        uint256 timestamp;
        bool executed;
    }
    
    struct Portfolio {
        address[] tokens;
        uint256[] balances;
        uint256 totalValue;
        uint256 lastRebalance;
    }
    
    struct CrossChainBridge {
        string bridgeId;
        address sourceToken;
        uint256 amount;
        string targetNetwork;
        address targetAddress;
        bool completed;
        uint256 timestamp;
    }
    
    // State variables
    mapping(address => AIAgent) public aiAgents;
    mapping(string => AIDecision) public aiDecisions;
    mapping(address => Portfolio) public portfolios;
    mapping(string => CrossChainBridge) public crossChainBridges;
    mapping(address => bool) public authorizedAgents;
    mapping(address => uint256) public agentNonces;
    
    address[] public registeredAgents;
    string[] public decisionIds;
    string[] public bridgeIds;
    
    // Constants
    uint256 public constant MAX_CONFIDENCE = 100;
    uint256 public constant MAX_RISK_SCORE = 100;
    uint256 public constant MIN_CONFIDENCE_THRESHOLD = 70;
    
    // Kontour Coin token
    IERC20 public kontourToken;
    
    // Modifiers
    modifier onlyAuthorizedAgent() {
        require(authorizedAgents[msg.sender], "Not authorized agent");
        _;
    }
    
    modifier validAgent(address agent) {
        require(aiAgents[agent].isActive, "Agent not active");
        _;
    }
    
    modifier validConfidence(uint256 confidence) {
        require(confidence <= MAX_CONFIDENCE, "Invalid confidence");
        require(confidence >= MIN_CONFIDENCE_THRESHOLD, "Confidence too low");
        _;
    }
    
    constructor(address _kontourToken) {
        kontourToken = IERC20(_kontourToken);
    }
    
    /**
     * @dev Register a new AI agent
     */
    function registerAIAgent(
        string memory agentId,
        string memory agentType,
        address agentAddress
    ) external onlyOwner {
        require(agentAddress != address(0), "Invalid agent address");
        require(!aiAgents[agentAddress].isActive, "Agent already registered");
        
        aiAgents[agentAddress] = AIAgent({
            agentId: agentId,
            agentType: agentType,
            agentAddress: agentAddress,
            totalTransactions: 0,
            successfulTransactions: 0,
            totalVolume: 0,
            isActive: true,
            registeredAt: block.timestamp
        });
        
        authorizedAgents[agentAddress] = true;
        registeredAgents.push(agentAddress);
        
        emit AIAgentRegistered(agentAddress, agentId, agentType);
    }
    
    /**
     * @dev Submit AI decision for execution
     */
    function submitAIDecision(
        string memory decisionId,
        string memory decisionType,
        uint256 confidence,
        uint256 riskScore,
        bytes32 dataHash
    ) external onlyAuthorizedAgent validConfidence(confidence) {
        require(bytes(decisionId).length > 0, "Invalid decision ID");
        require(aiDecisions[decisionId].timestamp == 0, "Decision already exists");
        require(riskScore <= MAX_RISK_SCORE, "Invalid risk score");
        
        aiDecisions[decisionId] = AIDecision({
            decisionId: decisionId,
            agent: msg.sender,
            decisionType: decisionType,
            confidence: confidence,
            riskScore: riskScore,
            dataHash: dataHash,
            timestamp: block.timestamp,
            executed: false
        });
        
        decisionIds.push(decisionId);
    }
    
    /**
     * @dev Execute AI decision
     */
    function executeAIDecision(
        string memory decisionId,
        address target,
        uint256 amount,
        bytes memory data
    ) external onlyAuthorizedAgent nonReentrant whenNotPaused {
        AIDecision storage decision = aiDecisions[decisionId];
        require(decision.timestamp > 0, "Decision not found");
        require(!decision.executed, "Decision already executed");
        require(decision.agent == msg.sender, "Not decision owner");
        
        // Execute the decision
        if (amount > 0 && target != address(0)) {
            require(kontourToken.transferFrom(msg.sender, target, amount), "Transfer failed");
        }
        
        if (data.length > 0) {
            (bool success,) = target.call(data);
            require(success, "External call failed");
        }
        
        decision.executed = true;
        
        // Update agent statistics
        AIAgent storage agent = aiAgents[msg.sender];
        agent.totalTransactions++;
        agent.totalVolume += amount;
        agent.successfulTransactions++;
        
        emit AIDecisionExecuted(msg.sender, decisionId, amount, target);
    }
    
    /**
     * @dev Rebalance portfolio based on AI decision
     */
    function rebalancePortfolio(
        address[] memory tokens,
        uint256[] memory targetAmounts
    ) external onlyAuthorizedAgent nonReentrant {
        require(tokens.length == targetAmounts.length, "Array length mismatch");
        require(tokens.length > 0, "Empty portfolio");
        
        Portfolio storage portfolio = portfolios[msg.sender];
        
        // Calculate total value
        uint256 totalValue = 0;
        for (uint256 i = 0; i < tokens.length; i++) {
            totalValue += targetAmounts[i];
        }
        
        // Update portfolio
        portfolio.tokens = tokens;
        portfolio.balances = targetAmounts;
        portfolio.totalValue = totalValue;
        portfolio.lastRebalance = block.timestamp;
        
        emit PortfolioRebalanced(msg.sender, tokens, targetAmounts);
    }
    
    /**
     * @dev Initiate cross-chain bridge transaction
     */
    function initiateCrossChainBridge(
        string memory bridgeId,
        address sourceToken,
        uint256 amount,
        string memory targetNetwork,
        address targetAddress
    ) external onlyAuthorizedAgent nonReentrant {
        require(bytes(bridgeId).length > 0, "Invalid bridge ID");
        require(sourceToken != address(0), "Invalid source token");
        require(amount > 0, "Invalid amount");
        require(targetAddress != address(0), "Invalid target address");
        require(crossChainBridges[bridgeId].timestamp == 0, "Bridge already exists");
        
        // Lock tokens
        IERC20(sourceToken).transferFrom(msg.sender, address(this), amount);
        
        crossChainBridges[bridgeId] = CrossChainBridge({
            bridgeId: bridgeId,
            sourceToken: sourceToken,
            amount: amount,
            targetNetwork: targetNetwork,
            targetAddress: targetAddress,
            completed: false,
            timestamp: block.timestamp
        });
        
        bridgeIds.push(bridgeId);
        
        emit CrossChainBridgeInitiated(msg.sender, amount, targetNetwork);
    }
    
    /**
     * @dev Complete cross-chain bridge transaction
     */
    function completeCrossChainBridge(string memory bridgeId) external onlyOwner {
        CrossChainBridge storage bridge = crossChainBridges[bridgeId];
        require(bridge.timestamp > 0, "Bridge not found");
        require(!bridge.completed, "Bridge already completed");
        
        bridge.completed = true;
        
        // In a real implementation, this would mint tokens on the target chain
        // For now, we just mark it as completed
    }
    
    /**
     * @dev Apply quantum security to transaction
     */
    function applyQuantumSecurity(
        bytes32 quantumHash,
        bytes memory quantumSignature
    ) external onlyAuthorizedAgent {
        require(quantumHash != bytes32(0), "Invalid quantum hash");
        require(quantumSignature.length > 0, "Invalid quantum signature");
        
        // In a real implementation, this would verify quantum signatures
        // For now, we just emit the event
        
        emit QuantumSecurityApplied(msg.sender, quantumHash);
    }
    
    /**
     * @dev Get AI agent statistics
     */
    function getAgentStats(address agent) external view returns (
        string memory agentId,
        string memory agentType,
        uint256 totalTransactions,
        uint256 successfulTransactions,
        uint256 totalVolume,
        uint256 successRate
    ) {
        AIAgent memory agentData = aiAgents[agent];
        uint256 rate = agentData.totalTransactions > 0 ? 
            (agentData.successfulTransactions * 100) / agentData.totalTransactions : 0;
        
        return (
            agentData.agentId,
            agentData.agentType,
            agentData.totalTransactions,
            agentData.successfulTransactions,
            agentData.totalVolume,
            rate
        );
    }
    
    /**
     * @dev Get portfolio information
     */
    function getPortfolio(address agent) external view returns (
        address[] memory tokens,
        uint256[] memory balances,
        uint256 totalValue,
        uint256 lastRebalance
    ) {
        Portfolio memory portfolio = portfolios[agent];
        return (
            portfolio.tokens,
            portfolio.balances,
            portfolio.totalValue,
            portfolio.lastRebalance
        );
    }
    
    /**
     * @dev Get all registered agents
     */
    function getAllAgents() external view returns (address[] memory) {
        return registeredAgents;
    }
    
    /**
     * @dev Get all decision IDs
     */
    function getAllDecisions() external view returns (string[] memory) {
        return decisionIds;
    }
    
    /**
     * @dev Get all bridge IDs
     */
    function getAllBridges() external view returns (string[] memory) {
        return bridgeIds;
    }
    
    /**
     * @dev Emergency pause
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    /**
     * @dev Unpause
     */
    function unpause() external onlyOwner {
        _unpause();
    }
    
    /**
     * @dev Deactivate AI agent
     */
    function deactivateAgent(address agent) external onlyOwner {
        aiAgents[agent].isActive = false;
        authorizedAgents[agent] = false;
    }
    
    /**
     * @dev Emergency withdrawal
     */
    function emergencyWithdraw(address token, uint256 amount) external onlyOwner {
        IERC20(token).transfer(owner(), amount);
    }
}
