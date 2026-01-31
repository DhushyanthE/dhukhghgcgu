const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("KontourCoin", function () {
  let KontourCoin;
  let kontourCoin;
  let owner;
  let addr1;
  let addr2;
  let addrs;

  const initialSupply = ethers.utils.parseUnits("1000000", 18); // 1 million tokens

  beforeEach(async function () {
    // Get the ContractFactory and Signers
    KontourCoin = await ethers.getContractFactory("KontourCoin");
    [owner, addr1, addr2, ...addrs] = await ethers.getSigners();

    // Deploy the contract
    kontourCoin = await KontourCoin.deploy(initialSupply);
    await kontourCoin.deployed();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await kontourCoin.owner()).to.equal(owner.address);
    });

    it("Should assign the total supply of tokens to the owner", async function () {
      const ownerBalance = await kontourCoin.balanceOf(owner.address);
      expect(await kontourCoin.totalSupply()).to.equal(ownerBalance);
    });

    it("Should have correct name and symbol", async function () {
      expect(await kontourCoin.name()).to.equal("KontourCoin");
      expect(await kontourCoin.symbol()).to.equal("KTC");
    });

    it("Should have 18 decimals", async function () {
      expect(await kontourCoin.decimals()).to.equal(18);
    });
  });

  describe("Transactions", function () {
    it("Should transfer tokens between accounts", async function () {
      // Transfer 50 tokens from owner to addr1
      await kontourCoin.transfer(addr1.address, 50);
      const addr1Balance = await kontourCoin.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(50);

      // Transfer 50 tokens from addr1 to addr2
      await kontourCoin.connect(addr1).transfer(addr2.address, 50);
      const addr2Balance = await kontourCoin.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(50);
    });

    it("Should fail if sender doesn't have enough tokens", async function () {
      const initialOwnerBalance = await kontourCoin.balanceOf(owner.address);

      // Try to send 1 token from addr1 (0 tokens) to owner
      await expect(
        kontourCoin.connect(addr1).transfer(owner.address, 1)
      ).to.be.revertedWith("ERC20: transfer amount exceeds balance");

      // Owner balance shouldn't have changed
      expect(await kontourCoin.balanceOf(owner.address)).to.equal(
        initialOwnerBalance
      );
    });

    it("Should update balances after transfers", async function () {
      const initialOwnerBalance = await kontourCoin.balanceOf(owner.address);

      // Transfer 100 tokens from owner to addr1
      await kontourCoin.transfer(addr1.address, 100);

      // Transfer 50 tokens from addr1 to addr2
      await kontourCoin.connect(addr1).transfer(addr2.address, 50);

      // Check balances
      const finalOwnerBalance = await kontourCoin.balanceOf(owner.address);
      expect(finalOwnerBalance).to.equal(initialOwnerBalance.sub(100));

      const addr1Balance = await kontourCoin.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(50);

      const addr2Balance = await kontourCoin.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(50);
    });
  });

  describe("Allowances", function () {
    it("Should update allowance when approve is called", async function () {
      await kontourCoin.approve(addr1.address, 100);
      expect(await kontourCoin.allowance(owner.address, addr1.address)).to.equal(100);
    });

    it("Should allow transferFrom when properly approved", async function () {
      await kontourCoin.approve(addr1.address, 100);
      await kontourCoin.connect(addr1).transferFrom(owner.address, addr2.address, 100);
      expect(await kontourCoin.balanceOf(addr2.address)).to.equal(100);
    });

    it("Should fail transferFrom if not enough allowance", async function () {
      await kontourCoin.approve(addr1.address, 50);
      await expect(
        kontourCoin.connect(addr1).transferFrom(owner.address, addr2.address, 100)
      ).to.be.revertedWith("ERC20: insufficient allowance");
    });
  });
});