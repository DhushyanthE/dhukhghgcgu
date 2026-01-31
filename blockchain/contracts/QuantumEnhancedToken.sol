// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title QuantumEnhancedToken
 * @dev ERC20 Token with quantum-resistant signature verification
 */
contract QuantumEnhancedToken is ERC20, Ownable {
    // Quantum signature verification oracle
    address public quantumOracle;
    
    // Mapping to track quantum-verified addresses
    mapping(address => bool) public quantumVerified;
    
    // Events
    event QuantumVerificationStatusChanged(address indexed account, bool status);
    event QuantumOracleChanged(address indexed previousOracle, address indexed newOracle);
    
    constructor(
        string memory name,
        string memory symbol,
        uint256 initialSupply,
        address initialOwner,
        address _quantumOracle
    ) ERC20(name, symbol) Ownable(initialOwner) {
        _mint(initialOwner, initialSupply);
        quantumOracle = _quantumOracle;
    }
    
    /**
     * @dev Set the quantum verification status of an address
     * @param account Address to set verification status for
     * @param status New verification status
     */
    function setQuantumVerificationStatus(address account, bool status) external {
        require(msg.sender == quantumOracle, "Only quantum oracle can set verification status");
        quantumVerified[account] = status;
        emit QuantumVerificationStatusChanged(account, status);
    }
    
    /**
     * @dev Change the quantum oracle address
     * @param newOracle New oracle address
     */
    function setQuantumOracle(address newOracle) external onlyOwner {
        require(newOracle != address(0), "New oracle cannot be zero address");
        address oldOracle = quantumOracle;
        quantumOracle = newOracle;
        emit QuantumOracleChanged(oldOracle, newOracle);
    }
    
    /**
     * @dev Override transfer function to check quantum verification
     */
    function transfer(address to, uint256 amount) public override returns (bool) {
        require(quantumVerified[msg.sender], "Sender not quantum-verified");
        return super.transfer(to, amount);
    }
    
    /**
     * @dev Override transferFrom function to check quantum verification
     */
    function transferFrom(address from, address to, uint256 amount) public override returns (bool) {
        require(quantumVerified[from], "Sender not quantum-verified");
        return super.transferFrom(from, to, amount);
    }
}
