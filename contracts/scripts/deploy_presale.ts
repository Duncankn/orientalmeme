import { ethers } from "hardhat";

async function main() {
    const LING_TOKEN_ADDRESS = "0x8cfa729387d242c12928B24A1C861cEC48632D13"; // Provided by user
    const RATE = 10000; // 1 BNB = 10,000 LING

    console.log("Deploying PresaleIDO...");
    console.log("LingToken Address:", LING_TOKEN_ADDRESS);
    console.log("Rate:", RATE);

    const PresaleIDO = await ethers.getContractFactory("PresaleIDO");
    const presale = await PresaleIDO.deploy(LING_TOKEN_ADDRESS, RATE);

    await presale.waitForDeployment();

    const address = await presale.getAddress();
    console.log(`PresaleIDO deployed to: ${address}`);

    console.log("To verify:");
    console.log(`npx hardhat verify --network bscTestnet ${address} ${LING_TOKEN_ADDRESS} ${RATE}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
