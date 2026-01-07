import { ethers } from "hardhat";

async function main() {
    const LING_TOKEN_ADDRESS = "0x8cfa729387d242c12928B24A1C861cEC48632D13"; // Existing LING

    // Get the deployer's address to use as the initial signer
    const [deployer] = await ethers.getSigners();
    const SIGNER_ADDRESS = deployer.address;

    console.log("Deploying NatalChartSBT...");
    console.log("Deployer:", deployer.address);
    console.log("LingToken Address:", LING_TOKEN_ADDRESS);
    console.log("Initial Signer Address:", SIGNER_ADDRESS);

    const NatalChartSBT = await ethers.getContractFactory("NatalChartSBT");
    const sbt = await NatalChartSBT.deploy(LING_TOKEN_ADDRESS, SIGNER_ADDRESS);

    await sbt.waitForDeployment();

    const address = await sbt.getAddress();
    console.log(`NatalChartSBT deployed to: ${address}`);

    console.log("To verify:");
    console.log(`npx hardhat verify --network bscTestnet ${address} ${LING_TOKEN_ADDRESS} ${SIGNER_ADDRESS}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
