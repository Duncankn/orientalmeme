import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "dotenv/config";
import "@nomicfoundation/hardhat-verify";

// Get keys from .env file
const PRIVATE_KEY = process.env.PRIVATE_KEY || "";
const BSC_TESTNET_RPC_URL = process.env.BSC_TESTNET_RPC_URL || "";
const BSCSCAN_API_KEY = process.env.BSCSCAN_API_KEY || "";

const config: HardhatUserConfig = {
    solidity: "0.8.28",
    networks: {
        // Add the BNB Testnet configuration
        bscTestnet: {
            url: BSC_TESTNET_RPC_URL,
            accounts: [PRIVATE_KEY],
            chainId: 97,
        },
    },
    etherscan: {
        apiKey: BSCSCAN_API_KEY,
        customChains: [
            {
                network: "bscTestnet",
                chainId: 97,
                urls: {
                    apiURL: "https://api.etherscan.io/v2/api",
                    browserURL: "https://bscscan.com/"
                }
            }
        ]
    }
};

export default config;
