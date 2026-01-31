// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Snapshot.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import "@openzeppelin/contracts/utils/math/SafeMath.sol";

contract KontourCoin is ERC20, ERC20Burnable, ERC20Snapshot, Pausable, Ownable, ERC20Votes {
    using SafeMath for uint256;

    uint256 public transferTaxRate = 0; // 0.5% = 50
    address public taxWallet;

    constructor(uint256 initialSupply)
        ERC20("Kontour Coin", "KTC")
        ERC20Votes()
    {
        _mint(msg.sender, initialSupply * 10 ** decimals());
        taxWallet = msg.sender;
    }

    function pause() public onlyOwner {
        _pause();
    }

    function unpause() public onlyOwner {
        _unpause();
    }

    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    function setTaxRate(uint256 _rate) external onlyOwner {
        require(_rate <= 1000, "Max 10%");
        transferTaxRate = _rate;
    }

    function setTaxWallet(address _wallet) external onlyOwner {
        require(_wallet != address(0), "Zero address");
        taxWallet = _wallet;
    }

    function snapshot() public onlyOwner {
        _snapshot();
    }

    function _beforeTokenTransfer(address from, address to, uint256 amount)
        internal
        override(ERC20, ERC20Snapshot)
    {
        super._beforeTokenTransfer(from, to, amount);
        require(!paused(), "Paused");
    }

    function _transfer(address sender, address recipient, uint256 amount)
        internal
        override
    {
        if (transferTaxRate > 0 && sender != owner() && recipient != owner()) {
            uint256 taxAmount = amount.mul(transferTaxRate).div(10000);
            uint256 sendAmount = amount.sub(taxAmount);

            super._transfer(sender, taxWallet, taxAmount);
            super._transfer(sender, recipient, sendAmount);
        } else {
            super._transfer(sender, recipient, amount);
        }
    }

    function _afterTokenTransfer(address from, address to, uint256 amount)
        internal
        override(ERC20, ERC20Votes)
    {
        super._afterTokenTransfer(from, to, amount);
    }

    function _mint(address to, uint256 amount)
        internal
        override(ERC20, ERC20Votes)
    {
        super._mint(to, amount);
    }

    function _burn(address account, uint256 amount)
        internal
        override(ERC20, ERC20Votes)
    {
        super._burn(account, amount);
    }
}
