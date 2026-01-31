// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract KontourVesting is Ownable {
    IERC20 public kontourToken;

    struct VestingSchedule {
        uint256 totalAmount;
        uint256 amountClaimed;
        uint256 startTime;
        uint256 duration;
    }

    mapping(address => VestingSchedule) public vestingSchedules;

    constructor(address _tokenAddress) {
        kontourToken = IERC20(_tokenAddress);
    }

    function setVesting(address beneficiary, uint256 amount, uint256 startTime, uint256 duration) external onlyOwner {
        vestingSchedules[beneficiary] = VestingSchedule({
            totalAmount: amount,
            amountClaimed: 0,
            startTime: startTime,
            duration: duration
        });
    }

    function claim() external {
        VestingSchedule storage schedule = vestingSchedules[msg.sender];
        require(block.timestamp >= schedule.startTime, "Vesting hasn't started yet");

        uint256 elapsed = block.timestamp - schedule.startTime;
        uint256 vestedAmount = elapsed >= schedule.duration
            ? schedule.totalAmount
            : schedule.totalAmount * elapsed / schedule.duration;

        uint256 claimable = vestedAmount - schedule.amountClaimed;
        require(claimable > 0, "Nothing to claim");

        schedule.amountClaimed += claimable;
        require(kontourToken.transfer(msg.sender, claimable), "Transfer failed");
    }
}
