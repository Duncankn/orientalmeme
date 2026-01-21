'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useSwitchChain } from 'wagmi';
import { parseEther } from 'viem';

// API BASE URL
const API_URL = 'http://localhost:3001';

// LING CONFIG
const LING_TOKEN_ADDRESS = '0x8cfa729387d242c12928B24A1C861cEC48632D13';
const TREASURY_ADDRESS = process.env.NEXT_PUBLIC_TREASURY_ADDRESS || '0x51777888199Bb1424825E3dFbE25E74dc4D88AC8';
const BSC_TESTNET_ID = 97;

const ERC20_ABI = [
    {
        name: 'transfer',
        type: 'function',
        stateMutability: 'nonpayable',
        inputs: [
            { name: 'to', type: 'address' },
            { name: 'amount', type: 'uint256' }
        ],
        outputs: [{ type: 'bool' }]
    }
] as const;

export default function PricingModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { token, refreshUser } = useAuth();
    const [mode, setMode] = useState<'fiat' | 'crypto'>('fiat');
    const [loading, setLoading] = useState(false);
    const [currentPackage, setCurrentPackage] = useState<string | null>(null);

    // Wagmi
    const { address, isConnected, chainId } = useAccount();
    const { switchChain } = useSwitchChain();
    const { data: hash, writeContract, isPending: isTxPending, error: txError } = useWriteContract();

    // Watch Transaction
    const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
        hash,
    });

    // Handle Verification after Confirmation
    useEffect(() => {
        if (isConfirmed && hash && currentPackage) {
            verifyBackend(hash!, currentPackage);
        }
    }, [isConfirmed, hash, currentPackage]);

    const verifyBackend = async (txHash: string, packageId: string) => {
        try {
            setLoading(true);
            const res = await axios.post(`${API_URL}/payment/verify-crypto`,
                { txHash, packageId },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                alert(`Success! Unlocked ${res.data.credits} credits.`);
                await refreshUser();
                onClose();
            }
        } catch (err: any) {
            console.error(err);
            alert(`Verification failed: ${err.response?.data?.error || err.message}`);
        } finally {
            setLoading(false);
            setCurrentPackage(null);
        }
    };

    if (!isOpen) return null;

    const handleStripe = async (packageId: string) => {
        try {
            setLoading(true);
            const res = await axios.post(`${API_URL}/payment/create-stripe-session`,
                {
                    packageId,
                    redirectUrl: window.location.href
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            window.location.href = res.data.url;
        } catch (error) {
            console.error(error);
            alert('Payment failed to initialize');
        } finally {
            setLoading(false);
        }
    };

    const handleCrypto = async (packageId: string) => {
        if (!isConnected) {
            alert("Please connect your wallet first!");
            return;
        }

        if (chainId !== BSC_TESTNET_ID) {
            try {
                switchChain({ chainId: BSC_TESTNET_ID });
                // We return here, user needs to click again after switch or we handle it?
                // For simplicity, alert them.
                return;
            } catch (e) {
                console.error(e);
                alert("Failed to switch to BSC Testnet");
                return;
            }
        }

        const amount = packageId === '1_question' ? '10000' : '100000';
        setCurrentPackage(packageId);

        writeContract({
            address: LING_TOKEN_ADDRESS,
            abi: ERC20_ABI,
            functionName: 'transfer',
            args: [TREASURY_ADDRESS as `0x${string}`, parseEther(amount)],
        });
    };

    const isProcessing = loading || isTxPending || isConfirming;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50">
            <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl w-full max-w-2xl shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white">✕</button>

                <h2 className="text-3xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 text-center">
                    Unlock the Oracle
                </h2>
                <p className="text-zinc-400 text-center mb-8">Choose your path to enlightenment</p>

                <div className="flex justify-center mb-6 gap-4">
                    <button
                        onClick={() => setMode('fiat')}
                        className={`px-6 py-2 rounded-full font-medium transition-all ${mode === 'fiat' ? 'bg-white text-black' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}
                    >
                        Credit Card (HKD)
                    </button>
                    <button
                        onClick={() => setMode('crypto')}
                        className={`px-6 py-2 rounded-full font-medium transition-all ${mode === 'crypto' ? 'bg-purple-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}
                    >
                        Crypto ($LING)
                    </button>
                </div>

                {isProcessing && (
                    <div className="absolute inset-0 bg-zinc-900/90 z-10 flex flex-col items-center justify-center rounded-2xl">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mb-4"></div>
                        <p className="text-white font-bold">
                            {isTxPending ? "Check your wallet..." : isConfirming ? "Confirming Transaction..." : "Verifying Payment..."}
                        </p>
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Card 1 */}
                    <div className="bg-black/40 border border-zinc-800 rounded-xl p-6 hover:border-purple-500/50 transition-colors">
                        <h3 className="text-xl font-bold text-white mb-2">Seeker</h3>
                        <div className="text-3xl font-bold text-purple-400 mb-4">
                            {mode === 'fiat' ? 'HKD$88' : '10,000 LING'}
                        </div>
                        <ul className="text-zinc-400 text-sm space-y-2 mb-6">
                            <li>• 1 Oracle Question</li>
                            <li>• Detailed Bazi Analysis</li>
                            <li>• Immediate Insight</li>
                        </ul>
                        <button
                            onClick={() => mode === 'fiat' ? handleStripe('1_question') : handleCrypto('1_question')}
                            disabled={isProcessing}
                            className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-lg transition-colors disabled:opacity-50"
                        >
                            Select
                        </button>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-gradient-to-b from-purple-900/20 to-black border border-purple-500/30 rounded-xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-purple-600 text-xs font-bold px-3 py-1 rounded-bl-lg">BEST VALUE</div>
                        <h3 className="text-xl font-bold text-white mb-2">Master</h3>
                        <div className="text-3xl font-bold text-purple-400 mb-4">
                            {mode === 'fiat' ? 'HKD$888' : '100,000 LING'}
                        </div>
                        <ul className="text-zinc-400 text-sm space-y-2 mb-6">
                            <li>• 12 Oracle Questions</li>
                            <li>• Complete Destiny Map</li>
                            <li>• Priority Processing</li>
                        </ul>
                        <button
                            onClick={() => mode === 'fiat' ? handleStripe('12_questions') : handleCrypto('12_questions')}
                            disabled={isProcessing}
                            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-purple-900/20 disabled:opacity-50"
                        >
                            Select
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
