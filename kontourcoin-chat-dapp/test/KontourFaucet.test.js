const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("KontourFaucet", function () {
  let KontourCoin;
  let kontourCoin;
  let KontourFaucet;
  let faucet;
  let owner;
  let addr1;
  let addr2;
  let addrs;

  const initialSupply = ethers.utils.parseUnits("1000000", 18); // 1 million tokens
  const amountPerRequest = ethers.utils.parseUnits("10", 18); // 10 KTC per request
  const cooldownPeriod = 86400; // 24 hours in seconds

  beforeEach(async function () {
    // Get the ContractFactory and Signers
    KontourCoin = await ethers.getContractFactory("KontourCoin");
    KontourFaucet = await ethers.getContractFactory("KontourFaucet");
    [owner, addr1, addr2, ...addrs] = await ethers.getSigners();

    // Deploy KontourCoin
    kontourCoin = await KontourCoin.deploy(initialSupply);
    await kontourCoin.deployed();

    // Deploy KontourFaucet
    faucet = await KontourFaucet.deploy(kontourCoin.address, amountPerRequest, cooldownPeriod);
    await faucet.deployed();

    // Fund the faucet
    await kontourCoin.transfer(faucet.address, ethers.utils.parseUnits("1000", 18));
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await faucet.owner()).to.equal(owner.address);
    });

    it("Should set the correct token address", async function () {
      expect(await faucet.token()).to.equal(kontourCoin.address);
    });

    it("Should set the correct amount per request", async function () {
      expect(await faucet.amountPerRequest()).to.equal(amountPerRequest);
    });

    it("Should set the correct cooldown period", async function () {
      expect(await faucet.cooldownPeriod()).to.equal(cooldownPeriod);
    });
  });

  describe("Token Requests", function () {
    it("Should dispense tokens on first request", async function () {
      await faucet.connect(addr1).requestTokens();
      expect(await kontourCoin.balanceOf(addr1.address)).to.equal(amountPerRequest);
    });

    it("Should emit TokensDispensed event", async function () {
      await expect(faucet.connect(addr1).requestTokens())
        .to.emit(faucet, "TokensDispensed")
        .withArgs(addr1.address, amountPerRequest);
    });

    it("Should fail if requesting again before cooldown period", async function () {
      await faucet.connect(addr1).requestTokens();
      
      await expect(
        faucet.connect(addr1).requestTokens()
      ).to.be.revertedWith("Cooldown period not elapsed");
    });

    it("Should allow requesting again after cooldown period", async function () {
      await faucet.connect(addr1).requestTokens();
      
      // Advance time by cooldown period + 1 second
      await time.increase(cooldownPeriod + 1);
      
      await faucet.connect(addr1).requestTokens();
      expect(await kontourCoin.balanceOf(addr1.address)).to.equal(amountPerRequest.mul(2));
    });

    it("Should fail if faucet balance is too low", async function () {
      // Withdraw all tokens from faucet
      await faucet.withdraw(await kontourCoin.balanceOf(faucet.address));
      
      await expect(
        faucet.connect(addr1).requestTokens()
      ).to.be.revertedWith("Faucet balance too low");
    });
  });

  describe("canRequestTokens", function () {
    it("Should return true for first-time requesters", async function () {
      const [canRequest, timeRemaining] = await faucet.canRequestTokens(addr1.address);
      expect(canRequest).to.equal(true);
      expect(timeRemaining).to.equal(0);
    });

    it("Should return false immediately after a request", async function () {
      await faucet.connect(addr1).requestTokens();
      
      const [canRequest, timeRemaining] = await faucet.canRequestTokens(addr1.address);
      expect(canRequest).to.equal(false);
      expect(timeRemaining).to.be.gt(0);
    });

    it("Should return true after cooldown period", async function () {
      await faucet.connect(addr1).requestTokens();
      
      // Advance time by cooldown period + 1 second
      await time.increase(cooldownPeriod + 1);
      
      const [canRequest, timeRemaining] = await faucet.canRequestTokens(addr1.address);
      expect(canRequest).to.equal(true);
      expect(timeRemaining).to.equal(0);
    });
  });

  describe("Owner Functions", function () {
    it("Should allow owner to refill the faucet", async function () {
      const refillAmount = ethers.utils.parseUnits("100", 18);
      
      // Approve faucet to take tokens
      await kontourCoin.approve(faucet.address, refillAmount);
      
      const initialBalance = await kontourCoin.balanceOf(faucet.address);
      await faucet.refill(refillAmount);
      const finalBalance = await kontourCoin.balanceOf(faucet.address);
      
      expect(finalBalance).to.equal(initialBalance.add(refillAmount));
    });

    it("Should emit FaucetRefilled event", async function () {
      const refillAmount = ethers.utils.parseUnits("100", 18);
      await kontourCoin.approve(faucet.address, refillAmount);
      
      await expect(faucet.refill(refillAmount))
        .to.emit(faucet, "FaucetRefilled")
        .withArgs(owner.address, refillAmount);
    });

    it("Should allow owner to change amount per request", async function () {
      const newAmount = ethers.utils.parseUnits("20", 18);
      
      await expect(faucet.setAmountPerRequest(newAmount))
        .to.emit(faucet, "AmountPerRequestChanged")
        .withArgs(amountPerRequest, newAmount);
      
      expect(await faucet.amountPerRequest()).to.equal(newAmount);
    });

    it("Should allow owner to change cooldown period", async function () {
      const newPeriod = 3600; // 1 hour
      
      await expect(faucet.setCooldownPeriod(newPeriod))
        .to.emit(faucet, "CooldownPeriodChanged")
        .withArgs(cooldownPeriod, newPeriod);
      
      expect(await faucet.cooldownPeriod()).to.equal(newPeriod);
    });

    it("Should allow owner to withdraw tokens", async function () {
      const withdrawAmount = ethers.utils.parseUnits("100", 18);
      
      const initialOwnerBalance = await kontourCoin.balanceOf(owner.address);
      const initialFaucetBalance = await kontourCoin.balanceOf(faucet.address);
      
      await faucet.withdraw(withdrawAmount);
      
      const finalOwnerBalance = await kontourCoin.balanceOf(owner.address);
      const finalFaucetBalance = await kontourCoin.balanceOf(faucet.address);
      
      expect(finalOwnerBalance).to.equal(initialOwnerBalance.add(withdrawAmount));
      expect(finalFaucetBalance).to.equal(initialFaucetBalance.sub(withdrawAmount));
    });

    it("Should allow owner to transfer ownership", async function () {
      await faucet.transferOwnership(addr1.address);
      expect(await faucet.owner()).to.equal(addr1.address);
    });

    it("Should fail if non-owner tries to call owner functions", async function () {
      await expect(
        faucet.connect(addr1).setAmountPerRequest(ethers.utils.parseUnits("20", 18))
      ).to.be.revertedWith("Only owner");
      
      await expect(
        faucet.connect(addr1).setCooldownPeriod(3600)
      ).to.be.revertedWith("Only owner");
      
      await expect(
        faucet.connect(addr1).withdraw(ethers.utils.parseUnits("100", 18))
      ).to.be.revertedWith("Only owner");
      
      await expect(
        faucet.connect(addr1).transferOwnership(addr2.address)
      ).to.be.revertedWith("Only owner");
    });
  });
});