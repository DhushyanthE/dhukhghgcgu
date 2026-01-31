// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract KontourAirdrop is Ownable {
    IERC20 public kontourToken;

    constructor(address _tokenAddress) {
        kontourToken = IERC20(_tokenAddress);
    }

    function airdrop(address[] calldata recipients, uint256[] calldata amounts) external onlyOwner {
        require(recipients.length == amounts.length, "Mismatch");
        for (uint256 i = 0; i < recipients.length; i++) {
            require(kontourToken.transfer(recipients[i], amounts[i]), "Transfer failed");
        }
    }

    function withdrawTokens(uint256 amount) external onlyOwner {
        kontourToken.transfer(msg.sender, amount);
    }

    function setTokenAddress(address _tokenAddress) external onlyOwner {
        kontourToken = IERC20(_tokenAddress);
    }
}
