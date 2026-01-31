// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "./KontourCoin.sol";

contract ChatService {
    KontourCoin public token;
    address public owner;
    uint256 public pricePerRequest; // in KTC (18 decimals)

    struct Request {
        address user;
        string prompt;
        bool fulfilled;
        string answer;
    }

    uint256 public nextRequestId;
    mapping(uint256 => Request) public requests;

    event ChatRequested(uint256 indexed id, address indexed user, string prompt);
    event ChatFulfilled(uint256 indexed id, string answer);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor(address _ktcToken, uint256 _pricePerRequest) {
        token = KontourCoin(_ktcToken);
        owner = msg.sender;
        pricePerRequest = _pricePerRequest;
    }

    /// @notice User pays KTC to request a chat
    function requestChat(string calldata prompt) external {
        // transfer price from user to this contract
        require(
            token.transferFrom(msg.sender, address(this), pricePerRequest),
            "Payment failed"
        );

        uint256 reqId = nextRequestId++;
        requests[reqId] = Request({
            user: msg.sender,
            prompt: prompt,
            fulfilled: false,
            answer: ""
        });
        emit ChatRequested(reqId, msg.sender, prompt);
    }

    /// @notice Owner (backend) fulfills the request
    function fulfillChat(uint256 reqId, string calldata answer) external onlyOwner {
        Request storage req = requests[reqId];
        require(!req.fulfilled, "Already fulfilled");
        req.fulfilled = true;
        req.answer = answer;
        emit ChatFulfilled(reqId, answer);
    }

    /// @notice Owner withdraws accumulated tokens
    function withdraw(uint256 amount) external onlyOwner {
        require(token.transfer(owner, amount), "Withdraw failed");
    }
}