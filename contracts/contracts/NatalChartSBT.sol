// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";

contract NatalChartSBT is ERC721URIStorage, Ownable, EIP712 {
    using ECDSA for bytes32;

    // State Variables
    IERC20 public immutable lingToken;
    address public signerAddress;
    uint256 public constant MINT_PRICE = 250 * 10**18; // 250 LING
    address public constant BURN_ADDRESS = 0x000000000000000000000000000000000000dEaD;
    
    uint256 private _nextTokenId;
    mapping(address => bool) public hasMinted;

    // EIP-712 TypeHash
    bytes32 private constant MINT_TYPEHASH = keccak256("Mint(address user,string tokenURI)");

    // Events
    event ChartMinted(address indexed user, uint256 indexed tokenId, string tokenURI);
    event SignerUpdated(address indexed newSigner);

    // Errors
    error AlreadyMinted();
    error InvalidSignature();
    error InsufficientAllowance();
    error InsufficientBalance();
    error SoulboundToken();

    constructor(address _lingToken, address _signer) 
        ERC721("Oriental Meme Destiny Chart", "OMMU-CHART") 
        Ownable(msg.sender)
        EIP712("Oriental Meme Destiny Chart", "1")
    {
        lingToken = IERC20(_lingToken);
        signerAddress = _signer;
        _nextTokenId = 1; // Start ID from 1
    }

    function setSigner(address _newSigner) external onlyOwner {
        signerAddress = _newSigner;
        emit SignerUpdated(_newSigner);
    }

    function mintWithSignature(string calldata _tokenURI, bytes calldata signature) external {
        if (hasMinted[msg.sender]) revert AlreadyMinted();

        // 1. Verify Signature
        bytes32 structHash = keccak256(abi.encode(
            MINT_TYPEHASH,
            msg.sender,
            keccak256(bytes(_tokenURI))
        ));
        
        bytes32 hash = _hashTypedDataV4(structHash);
        address recoveredSigner = ECDSA.recover(hash, signature);
        
        if (recoveredSigner != signerAddress) revert InvalidSignature();

        // 2. Burn LING
        if (lingToken.allowance(msg.sender, address(this)) < MINT_PRICE) revert InsufficientAllowance();
        if (lingToken.balanceOf(msg.sender) < MINT_PRICE) revert InsufficientBalance();
        
        bool success = lingToken.transferFrom(msg.sender, BURN_ADDRESS, MINT_PRICE);
        require(success, "Transfer failed");

        // 3. Mint SBT
        uint256 tokenId = _nextTokenId++;
        _mint(msg.sender, tokenId);
        _setTokenURI(tokenId, _tokenURI);
        hasMinted[msg.sender] = true;

        emit ChartMinted(msg.sender, tokenId, _tokenURI);
    }

    // Soulbound Logic: Prevent transfers
    function transferFrom(address from, address to, uint256 tokenId) public override(ERC721, IERC721) {
        revert SoulboundToken();
    }

    function safeTransferFrom(address from, address to, uint256 tokenId, bytes memory data) public override(ERC721, IERC721) {
        revert SoulboundToken();
    }
    
    // Allow burning by owner (optional, but good for cleanup if needed, or just block it too)
    // For strict SBT, usually burn is allowed by the holder. 
    // But PRD says "Non-transferable". It doesn't explicitly ban burning. 
    // I'll leave _burn accessible via internal logic if needed, but public transfer is blocked.
    // Actually, standard OpenZeppelin transferFrom calls _update. 
    // In OZ 5.x, we should override _update. Let's check OZ version.
    // package.json says ^5.4.0. So I should override _update.
    
    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            revert SoulboundToken();
        }
        return super._update(to, tokenId, auth);
    }
}
