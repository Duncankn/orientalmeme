export const CONTRACTS = {
    LING: {
        address: "0x8cfa729387d242c12928B24A1C861cEC48632D13",
        abi: [
            {
                inputs: [{ name: "account", type: "address" }],
                name: "balanceOf",
                outputs: [{ name: "", type: "uint256" }],
                stateMutability: "view",
                type: "function",
            },
            {
                inputs: [
                    { name: "spender", type: "address" },
                    { name: "amount", type: "uint256" },
                ],
                name: "approve",
                outputs: [{ name: "", type: "bool" }],
                stateMutability: "nonpayable",
                type: "function",
            },
        ],
    },
    STAKING: {
        address: "0x3220E19D7745C3E65beBD5dEa807A42e9CF8E442",
        abi: [
            {
                inputs: [{ name: "amount", type: "uint256" }],
                name: "stake",
                outputs: [],
                stateMutability: "nonpayable",
                type: "function",
            },
            {
                inputs: [{ name: "amount", type: "uint256" }],
                name: "withdraw",
                outputs: [],
                stateMutability: "nonpayable",
                type: "function",
            },
            {
                inputs: [],
                name: "getReward",
                outputs: [],
                stateMutability: "nonpayable",
                type: "function",
            },
            {
                inputs: [{ name: "account", type: "address" }],
                name: "earned",
                outputs: [{ name: "", type: "uint256" }],
                stateMutability: "view",
                type: "function",
            },
            {
                inputs: [{ name: "account", type: "address" }],
                name: "balanceOf",
                outputs: [{ name: "", type: "uint256" }],
                stateMutability: "view",
                type: "function",
            },
            {
                inputs: [],
                name: "totalSupply",
                outputs: [{ name: "", type: "uint256" }],
                stateMutability: "view",
                type: "function",
            },
            {
                inputs: [],
                name: "rewardPerToken",
                outputs: [{ name: "", type: "uint256" }],
                stateMutability: "view",
                type: "function",
            },
        ],
    },
    PRESALE: {
        address: "0x938EFEe6A9c782B2FfF8dDaF9e31b4d1c84E44ee",
        abi: [
            {
                inputs: [],
                name: "buyTokens",
                outputs: [],
                stateMutability: "payable",
                type: "function",
            },
            {
                inputs: [],
                name: "rate",
                outputs: [{ name: "", type: "uint256" }],
                stateMutability: "view",
                type: "function",
            },
            {
                inputs: [],
                name: "weiRaised",
                outputs: [{ name: "", type: "uint256" }],
                stateMutability: "view",
                type: "function",
            },
            {
                inputs: [],
                name: "isPresaleActive",
                outputs: [{ name: "", type: "bool" }],
                stateMutability: "view",
                type: "function",
            },
        ],
    },
} as const;
