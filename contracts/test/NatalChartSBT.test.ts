import { expect } from "chai";
import { ethers } from "hardhat";
import { NatalChartSBT, MockERC20 } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("NatalChartSBT", function () {
    let sbt: NatalChartSBT;
    let ling: MockERC20;
    let owner: HardhatEthersSigner;
    let user: HardhatEthersSigner;
    let signer: HardhatEthersSigner;
    let other: HardhatEthersSigner;

    const MINT_PRICE = ethers.parseEther("100");
    const TOKEN_URI = "ipfs://QmTest";

    beforeEach(async function () {
        [owner, user, signer, other] = await ethers.getSigners();

        // Deploy Mock LING
        const MockToken = await ethers.getContractFactory("MockERC20");
        ling = await MockToken.deploy();
        await ling.waitForDeployment();

        // Deploy SBT
        const NatalChartSBT = await ethers.getContractFactory("NatalChartSBT");
        sbt = await NatalChartSBT.deploy(await ling.getAddress(), signer.address);
        await sbt.waitForDeployment();

        // Mint LING to user
        await ling.mint(user.address, ethers.parseEther("1000"));
    });

    it("Should allow minting with valid signature", async function () {
        // 1. Approve LING
        await ling.connect(user).approve(await sbt.getAddress(), MINT_PRICE);

        // 2. Create Signature
        const domain = {
            name: "Oriental Meme Destiny Chart",
            version: "1",
            chainId: (await ethers.provider.getNetwork()).chainId,
            verifyingContract: await sbt.getAddress(),
        };

        const types = {
            Mint: [
                { name: "user", type: "address" },
                { name: "tokenURI", type: "string" },
            ],
        };

        const value = {
            user: user.address,
            tokenURI: TOKEN_URI,
        };

        const signature = await signer.signTypedData(domain, types, value);

        // 3. Mint
        await expect(sbt.connect(user).mintWithSignature(TOKEN_URI, signature))
            .to.emit(sbt, "ChartMinted")
            .withArgs(user.address, 1, TOKEN_URI);

        // 4. Verify State
        expect(await sbt.ownerOf(1)).to.equal(user.address);
        expect(await sbt.tokenURI(1)).to.equal(TOKEN_URI);
        expect(await sbt.hasMinted(user.address)).to.be.true;

        // 5. Verify Burn
        const deadBalance = await ling.balanceOf("0x000000000000000000000000000000000000dEaD");
        expect(deadBalance).to.equal(MINT_PRICE);
    });

    it("Should fail with invalid signature", async function () {
        await ling.connect(user).approve(await sbt.getAddress(), MINT_PRICE);

        // Sign with wrong signer (owner instead of signer)
        const domain = {
            name: "Oriental Meme Destiny Chart",
            version: "1",
            chainId: (await ethers.provider.getNetwork()).chainId,
            verifyingContract: await sbt.getAddress(),
        };
        const types = {
            Mint: [
                { name: "user", type: "address" },
                { name: "tokenURI", type: "string" },
            ],
        };
        const value = {
            user: user.address,
            tokenURI: TOKEN_URI,
        };

        const signature = await owner.signTypedData(domain, types, value);

        await expect(sbt.connect(user).mintWithSignature(TOKEN_URI, signature))
            .to.be.revertedWithCustomError(sbt, "InvalidSignature");
    });

    it("Should fail if already minted", async function () {
        await ling.connect(user).approve(await sbt.getAddress(), MINT_PRICE * 2n);

        // First mint
        const domain = {
            name: "Oriental Meme Destiny Chart",
            version: "1",
            chainId: (await ethers.provider.getNetwork()).chainId,
            verifyingContract: await sbt.getAddress(),
        };
        const types = {
            Mint: [
                { name: "user", type: "address" },
                { name: "tokenURI", type: "string" },
            ],
        };
        const value = {
            user: user.address,
            tokenURI: TOKEN_URI,
        };
        const signature = await signer.signTypedData(domain, types, value);

        await sbt.connect(user).mintWithSignature(TOKEN_URI, signature);

        // Second mint attempt
        await expect(sbt.connect(user).mintWithSignature(TOKEN_URI, signature))
            .to.be.revertedWithCustomError(sbt, "AlreadyMinted");
    });

    it("Should be soulbound (non-transferable)", async function () {
        await ling.connect(user).approve(await sbt.getAddress(), MINT_PRICE);

        // Mint
        const domain = {
            name: "Oriental Meme Destiny Chart",
            version: "1",
            chainId: (await ethers.provider.getNetwork()).chainId,
            verifyingContract: await sbt.getAddress(),
        };
        const types = {
            Mint: [
                { name: "user", type: "address" },
                { name: "tokenURI", type: "string" },
            ],
        };
        const value = {
            user: user.address,
            tokenURI: TOKEN_URI,
        };
        const signature = await signer.signTypedData(domain, types, value);
        await sbt.connect(user).mintWithSignature(TOKEN_URI, signature);

        // Try transfer
        await expect(sbt.connect(user).transferFrom(user.address, other.address, 1))
            .to.be.revertedWithCustomError(sbt, "SoulboundToken");

        await expect(sbt.connect(user)["safeTransferFrom(address,address,uint256)"](user.address, other.address, 1))
            .to.be.revertedWithCustomError(sbt, "SoulboundToken");
    });
});
