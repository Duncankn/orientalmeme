// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract PresaleIDO is Ownable, ReentrancyGuard {
    IERC20 public lingToken;
    uint256 public rate; // How many LING per 1 BNB (wei)
    uint256 public weiRaised;
    bool public isPresaleActive;

    event TokensPurchased(address indexed purchaser, uint256 value, uint256 amount);
    event RateUpdated(uint256 newRate);
    event PresaleStatusUpdated(bool isActive);

    constructor(address _lingToken, uint256 _rate) Ownable(msg.sender) {
        lingToken = IERC20(_lingToken);
        rate = _rate;
        isPresaleActive = true;
    }

    receive() external payable {
        buyTokens();
    }

    function buyTokens() public payable nonReentrant {
        require(isPresaleActive, "Presale is not active");
        require(msg.value > 0, "Wei amount is 0");

        uint256 tokens = (msg.value * rate); // Assuming 18 decimals for both BNB and LING
        
        // Check allowance/balance of contract
        uint256 contractBalance = lingToken.balanceOf(address(this));
        require(contractBalance >= tokens, "Insufficient LING in contract");

        weiRaised += msg.value;

        lingToken.transfer(msg.sender, tokens);
        emit TokensPurchased(msg.sender, msg.value, tokens);
    }

    function setRate(uint256 _rate) external onlyOwner {
        rate = _rate;
        emit RateUpdated(_rate);
    }

    function setPresaleStatus(bool _isActive) external onlyOwner {
        isPresaleActive = _isActive;
        emit PresaleStatusUpdated(_isActive);
    }

    function withdrawBNB() external onlyOwner {
        uint256 balance = address(this).balance;
        payable(owner()).transfer(balance);
    }

    function withdrawLing() external onlyOwner {
        uint256 balance = lingToken.balanceOf(address(this));
        lingToken.transfer(owner(), balance);
    }
}
