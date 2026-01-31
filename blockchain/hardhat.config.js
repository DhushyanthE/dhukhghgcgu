require("@nomicfoundation/hardhat-toolbox");
require("@chainlink/hardhat-chainlink");
require("hardhat-deploy");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    hardhat: {
      chainId: 31337,
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
    mainnet: {
      url: process.env.MAINNET_RPC_URL || "https://eth-mainnet.g.alchemy.com/v2/demo",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 1,
      gasPrice: 30e9, // 30 gwei
      timeout: 60000,
    },
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://eth-sepolia.g.alchemy.com/v2/demo",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 11155111,
      gasPrice: 20e9, // 20 gwei
    },
    polygon: {
      url: process.env.POLYGON_RPC_URL || "https://polygon-rpc.com",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 137,
      gasPrice: 30e9,
    },
    arbitrum: {
      url: process.env.ARBITRUM_RPC_URL || "https://arb1.arbitrum.io/rpc",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 42161,
      gasPrice: 1e9, // 1 gwei
    },
    optimism: {
      url: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 10,
      gasPrice: 1e9, // 1 gwei
    },
  },
  namedAccounts: {
    deployer: {
      default: 0,
    },
  },
  etherscan: {
    apiKey: {
      mainnet: process.env.ETHERSCAN_API_KEY,
      sepolia: process.env.ETHERSCAN_API_KEY,
      polygon: process.env.POLYGONSCAN_API_KEY,
      arbitrumOne: process.env.ARBISCAN_API_KEY,
      optimisticEthereum: process.env.OPTIMISM_API_KEY,
    },
  },
  gasReporter: {
    enabled: process.env.REPORT_GAS !== undefined,
    currency: "USD",
  },
  chainlink: {
    // Chainlink configuration
    networks: {
      mainnet: {
        linkToken: "0x514910771AF9Ca656af840dff83E8264EcF986CA",
        vrfCoordinator: "0xAE975071Be8F8eE67addBC1A82488F1C24858067",
        functionsRouter: "0x65C939B26b8b2A8b8E8b8b8b8b8b8b8b8b8b8b8b",
        ccipRouter: "0x80226fc0Ee2b096224EeAc085Bb9a8cba1146f7D",
        feeds: {
          ethUsd: "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419",
          btcUsd: "0xF4030086522a5bEEa4988F8cA5B36dbC97BeE88c",
          linkUsd: "0x2c1d072e956AFFC0D435Cb7AC38EF18d24d9127c",
        },
      },
      sepolia: {
        linkToken: "0x779877A7B0D9E8603169DdbD7836e478b4624789",
        vrfCoordinator: "0x8103B0A8A00be2DDC778e6e7eaa21791Cd364625",
        functionsRouter: "0xb83E47C2bC239B3bf370bc41e1459A34b41238D0",
        feeds: {
          ethUsd: "0x694AA1769357215DE4FAC081bf1f309aDC325306",
          btcUsd: "0x1b44F3514812d835EB1BDB0acB33d3fA3351Ee43",
          linkUsd: "0xc59E3633BAAC79493d908e63626716e204A45EdF",
        },
      },
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
    deploy: "./deploy",
  },
  mocha: {
    timeout: 40000,
  },
};
