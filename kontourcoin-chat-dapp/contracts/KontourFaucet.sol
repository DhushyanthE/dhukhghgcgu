npx hardhat run scripts/deploy.js --network goerli
cd quantum
pip install -r requirements.txt
python quantum_api.py
cd worker
npm install
node index.js
cd frontend
npm install
npm start
node scripts/distribute-tokens.js <user-address> <amount>
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "./KontourCoin.sol";

/**
 * @title KontourFaucet
 * @dev A simple faucet contract for distributing KontourCoin (KTC) tokens on testnets
 */
contract KontourFaucet {
    KontourCoin public token;
    address public owner;
    uint256 public amountPerRequest;
    uint256 public cooldownPeriod;
    
    mapping(address => uint256) public lastRequestTime;
    
    event TokensDispensed(address indexed recipient, uint256 amount);
    event FaucetRefilled(address indexed refiller, uint256 amount);
    event AmountPerRequestChanged(uint256 oldAmount, uint256 newAmount);
    event CooldownPeriodChanged(uint256 oldPeriod, uint256 newPeriod);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }
    
    /**
     * @dev Constructor
     * @param _token Address of the KontourCoin token
     * @param _amountPerRequest Amount of tokens to dispense per request (in token units)
     * @param _cooldownPeriod Time in seconds between allowed requests from the same address
     */
    constructor(address _token, uint256 _amountPerRequest, uint256 _cooldownPeriod) {
        token = KontourCoin(_token);
        owner = msg.sender;
        amountPerRequest = _amountPerRequest;
        cooldownPeriod = _cooldownPeriod;
    }
    
    /**
     * @dev Request tokens from the faucet
     */
    function requestTokens() external {
        require(
            block.timestamp >= lastRequestTime[msg.sender] + cooldownPeriod,
            "Cooldown period not elapsed"
        );
        
        require(
            token.balanceOf(address(this)) >= amountPerRequest,
            "Faucet balance too low"
        );
        
        lastRequestTime[msg.sender] = block.timestamp;
        
        require(
            token.transfer(msg.sender, amountPerRequest),
            "Token transfer failed"
        );
        
        emit TokensDispensed(msg.sender, amountPerRequest);
    }
    
    /**
     * @dev Check if an address can request tokens
     * @param _address Address to check
     * @return bool Whether the address can request tokens
     * @return uint256 Time remaining until request is allowed (0 if allowed now)
     */
    function canRequestTokens(address _address) external view returns (bool, uint256) {
        uint256 lastRequest = lastRequestTime[_address];
        
        if (lastRequest == 0) {
            return (true, 0);
        }
        
        uint256 nextRequestTime = lastRequest + cooldownPeriod;
        
        if (block.timestamp >= nextRequestTime) {
            return (true, 0);
        } else {
            return (false, nextRequestTime - block.timestamp);
        }
    }
    
    /**
     * @dev Refill the faucet with tokens
     * @param _amount Amount of tokens to add to the faucet
     */
    function refill(uint256 _amount) external {
        require(
            token.transferFrom(msg.sender, address(this), _amount),
            "Token transfer failed"
        );
        
        emit FaucetRefilled(msg.sender, _amount);
    }
    
    /**
     * @dev Change the amount of tokens dispensed per request
     * @param _newAmount New amount per request
     */
    function setAmountPerRequest(uint256 _newAmount) external onlyOwner {
        require(_newAmount > 0, "Amount must be greater than 0");
        
        uint256 oldAmount = amountPerRequest;
        amountPerRequest = _newAmount;
        
        emit AmountPerRequestChanged(oldAmount, _newAmount);
    }
    
    /**
     * @dev Change the cooldown period
     * @param _newPeriod New cooldown period in seconds
     */
    function setCooldownPeriod(uint256 _newPeriod) external onlyOwner {
        uint256 oldPeriod = cooldownPeriod;
        cooldownPeriod = _newPeriod;
        
        emit CooldownPeriodChanged(oldPeriod, _newPeriod);
    }
    
    /**
     * @dev Withdraw tokens from the faucet (emergency function)
     * @param _amount Amount of tokens to withdraw
     */
    function withdraw(uint256 _amount) external onlyOwner {
        require(
            token.transfer(owner, _amount),
            "Token transfer failed"
        );
    }
    
    /**
     * @dev Transfer ownership of the faucet
     * @param _newOwner Address of the new owner
     */
    function transferOwnership(address _newOwner) external onlyOwner {
        require(_newOwner != address(0), "New owner cannot be zero address");
        owner = _newOwner;
    }
}