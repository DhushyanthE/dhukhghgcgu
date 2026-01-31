const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ChatService", function () {
  let KontourCoin;
  let kontourCoin;
  let ChatService;
  let chatService;
  let owner;
  let addr1;
  let addr2;
  let addrs;

  const initialSupply = ethers.utils.parseUnits("1000000", 18); // 1 million tokens
  const pricePerRequest = ethers.utils.parseUnits("5", 18); // 5 KTC per request

  beforeEach(async function () {
    // Get the ContractFactory and Signers
    KontourCoin = await ethers.getContractFactory("KontourCoin");
    ChatService = await ethers.getContractFactory("ChatService");
    [owner, addr1, addr2, ...addrs] = await ethers.getSigners();

    // Deploy KontourCoin
    kontourCoin = await KontourCoin.deploy(initialSupply);
    await kontourCoin.deployed();

    // Deploy ChatService
    chatService = await ChatService.deploy(kontourCoin.address, pricePerRequest);
    await chatService.deployed();

    // Transfer some tokens to addr1 for testing
    await kontourCoin.transfer(addr1.address, ethers.utils.parseUnits("100", 18));
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await chatService.owner()).to.equal(owner.address);
    });

    it("Should set the correct token address", async function () {
      expect(await chatService.token()).to.equal(kontourCoin.address);
    });

    it("Should set the correct price per request", async function () {
      expect(await chatService.pricePerRequest()).to.equal(pricePerRequest);
    });

    it("Should initialize nextRequestId to 0", async function () {
      expect(await chatService.nextRequestId()).to.equal(0);
    });
  });

  describe("Chat Requests", function () {
    beforeEach(async function () {
      // Approve ChatService to spend addr1's tokens
      await kontourCoin.connect(addr1).approve(chatService.address, pricePerRequest);
    });

    it("Should emit ChatRequested event when requesting a chat", async function () {
      await expect(chatService.connect(addr1).requestChat("Hello, world!"))
        .to.emit(chatService, "ChatRequested")
        .withArgs(0, addr1.address, "Hello, world!");
    });

    it("Should increment nextRequestId after a request", async function () {
      await chatService.connect(addr1).requestChat("Hello, world!");
      expect(await chatService.nextRequestId()).to.equal(1);
    });

    it("Should transfer tokens from user to contract", async function () {
      const initialBalance = await kontourCoin.balanceOf(addr1.address);
      await chatService.connect(addr1).requestChat("Hello, world!");
      const finalBalance = await kontourCoin.balanceOf(addr1.address);
      
      expect(finalBalance).to.equal(initialBalance.sub(pricePerRequest));
      expect(await kontourCoin.balanceOf(chatService.address)).to.equal(pricePerRequest);
    });

    it("Should fail if user hasn't approved enough tokens", async function () {
      // Reset approval to 0
      await kontourCoin.connect(addr1).approve(chatService.address, 0);
      
      await expect(
        chatService.connect(addr1).requestChat("Hello, world!")
      ).to.be.revertedWith("ERC20: insufficient allowance");
    });

    it("Should fail if user doesn't have enough tokens", async function () {
      // Transfer all tokens from addr2 to owner
      const addr2Balance = await kontourCoin.balanceOf(addr2.address);
      if (addr2Balance.gt(0)) {
        await kontourCoin.connect(addr2).transfer(owner.address, addr2Balance);
      }
      
      // Approve spending
      await kontourCoin.connect(addr2).approve(chatService.address, pricePerRequest);
      
      await expect(
        chatService.connect(addr2).requestChat("Hello, world!")
      ).to.be.revertedWith("ERC20: transfer amount exceeds balance");
    });
  });

  describe("Chat Fulfillment", function () {
    beforeEach(async function () {
      // Approve ChatService to spend addr1's tokens
      await kontourCoin.connect(addr1).approve(chatService.address, pricePerRequest);
      
      // Create a request
      await chatService.connect(addr1).requestChat("Hello, world!");
    });

    it("Should emit ChatFulfilled event when fulfilling a chat", async function () {
      await expect(chatService.fulfillChat(0, "Hello from AI!"))
        .to.emit(chatService, "ChatFulfilled")
        .withArgs(0, "Hello from AI!");
    });

    it("Should mark the request as fulfilled", async function () {
      await chatService.fulfillChat(0, "Hello from AI!");
      const request = await chatService.requests(0);
      expect(request.fulfilled).to.equal(true);
    });

    it("Should store the answer", async function () {
      await chatService.fulfillChat(0, "Hello from AI!");
      const request = await chatService.requests(0);
      expect(request.answer).to.equal("Hello from AI!");
    });

    it("Should fail if not called by owner", async function () {
      await expect(
        chatService.connect(addr1).fulfillChat(0, "Hello from AI!")
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should fail if request doesn't exist", async function () {
      await expect(
        chatService.fulfillChat(999, "Hello from AI!")
      ).to.be.revertedWith("Request does not exist");
    });

    it("Should fail if request is already fulfilled", async function () {
      await chatService.fulfillChat(0, "Hello from AI!");
      
      await expect(
        chatService.fulfillChat(0, "Another response")
      ).to.be.revertedWith("Request already fulfilled");
    });
  });

  describe("Owner Functions", function () {
    it("Should allow owner to withdraw tokens", async function () {
      // First make a request to get some tokens in the contract
      await kontourCoin.connect(addr1).approve(chatService.address, pricePerRequest);
      await chatService.connect(addr1).requestChat("Hello, world!");
      
      const initialBalance = await kontourCoin.balanceOf(owner.address);
      await chatService.withdrawTokens(pricePerRequest);
      const finalBalance = await kontourCoin.balanceOf(owner.address);
      
      expect(finalBalance).to.equal(initialBalance.add(pricePerRequest));
      expect(await kontourCoin.balanceOf(chatService.address)).to.equal(0);
    });

    it("Should fail if non-owner tries to withdraw tokens", async function () {
      await expect(
        chatService.connect(addr1).withdrawTokens(pricePerRequest)
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should allow owner to change price per request", async function () {
      const newPrice = ethers.utils.parseUnits("10", 18);
      await chatService.setPricePerRequest(newPrice);
      expect(await chatService.pricePerRequest()).to.equal(newPrice);
    });

    it("Should fail if non-owner tries to change price", async function () {
      const newPrice = ethers.utils.parseUnits("10", 18);
      await expect(
        chatService.connect(addr1).setPricePerRequest(newPrice)
      ).to.be.revertedWith("Ownable: caller is not the owner");
    });
  });
});