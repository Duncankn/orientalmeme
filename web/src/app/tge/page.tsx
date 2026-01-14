"use client";

import Navbar from "@/components/Navbar";
import { CONTRACTS } from "@/constants/contracts";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useState, useEffect } from "react";
import { parseEther, formatEther } from "viem";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";

export default function TGEPage() {
    const { t } = useLanguage();
    const { address } = useAccount();
    const [amount, setAmount] = useState("");
    const [lingAmount, setLingAmount] = useState("0");

    const { data: rate } = useReadContract({
        address: CONTRACTS.PRESALE.address,
        abi: CONTRACTS.PRESALE.abi,
        functionName: "rate",
    });

    const { data: weiRaised } = useReadContract({
        address: CONTRACTS.PRESALE.address,
        abi: CONTRACTS.PRESALE.abi,
        functionName: "weiRaised",
    });

    const { writeContract, data: hash, isPending, error: writeError } = useWriteContract();
    const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
        hash,
    });

    useEffect(() => {
        if (amount && rate) {
            const rateNum = Number(rate);
            const amountNum = Number(amount);
            if (!isNaN(amountNum)) {
                setLingAmount((amountNum * rateNum).toString());
            }
        } else {
            setLingAmount("0");
        }
    }, [amount, rate]);

    const handleBuy = () => {
        if (!amount) return;
        writeContract({
            address: CONTRACTS.PRESALE.address,
            abi: CONTRACTS.PRESALE.abi,
            functionName: "buyTokens",
            value: parseEther(amount),
        });
    };

    const raisedBNB = weiRaised ? formatEther(weiRaised as bigint) : "0";
    const progress = Math.min((Number(raisedBNB) / 100) * 100, 100); // Assuming 100 BNB hardcap for demo

    return (
        <main className="min-h-screen flex flex-col bg-background">
            <Navbar />

            <div className="flex-1 max-w-7xl mx-auto px-4 py-12 w-full">
                <div className="grid md:grid-cols-2 gap-12 items-start">

                    {/* Left Column: Info */}
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                            </span>
                            {t('presale.live')}
                        </div>

                        <h1 className="text-5xl font-bold mb-6">{t('presale.title')}</h1>
                        <p className="text-subtext text-lg mb-8">
                            {t('presale.desc')}
                        </p>

                        <div className="bg-surface border border-white/5 rounded-2xl p-6 mb-8">
                            <h3 className="text-lg font-bold mb-4">{t('presale.details')}</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-subtext">{t('presale.totalSupply')}</span>
                                    <span className="font-mono">1,000,000,000 $LING</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-subtext">{t('presale.rate')}</span>
                                    <span className="font-mono">1 BNB = {rate ? rate.toString() : "..."} $LING</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-subtext">{t('presale.hardCap')}</span>
                                    <span className="font-mono">100 BNB</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-subtext">{t('presale.contract')}</span>
                                    <a
                                        href={`https://testnet.bscscan.com/address/${CONTRACTS.PRESALE.address}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-mono text-primary hover:underline truncate ml-4"
                                    >
                                        {CONTRACTS.PRESALE.address.slice(0, 6)}...{CONTRACTS.PRESALE.address.slice(-4)}
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Buy Card */}
                    <div className="bg-surface border border-white/10 rounded-3xl p-8 shadow-2xl shadow-primary/5">
                        <h2 className="text-2xl font-bold mb-6">{t('presale.buyTitle')}</h2>

                        {/* Progress */}
                        <div className="mb-8">
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-subtext">{t('presale.progress')}</span>
                                <span className="font-bold text-primary">{progress.toFixed(1)}%</span>
                            </div>
                            <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-1000"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <div className="flex justify-between text-xs text-subtext mt-2">
                                <span>{raisedBNB} BNB</span>
                                <span>100 BNB</span>
                            </div>
                        </div>

                        {/* Input */}
                        <div className="space-y-4 mb-8">
                            <div>
                                <label className="block text-sm font-medium text-subtext mb-2">{t('presale.payAmount')}</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        placeholder="0.0"
                                        className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-primary transition-colors"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-subtext">BNB</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-subtext mb-2">{t('presale.receive')}</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={lingAmount}
                                        readOnly
                                        className="w-full bg-white/5 border border-transparent rounded-xl px-4 py-3 text-lg text-subtext"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-subtext">$LING</span>
                                </div>
                            </div>
                        </div>

                        {/* Action Button */}
                        <button
                            onClick={handleBuy}
                            disabled={!amount || isPending || isConfirming}
                            className="w-full bg-primary text-white font-bold py-4 rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isPending || isConfirming ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    {t('presale.processing')}
                                </>
                            ) : (
                                t('presale.buyButton')
                            )}
                        </button>

                        {/* Status Messages */}
                        {isConfirmed && (
                            <div className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 text-green-400">
                                <CheckCircle2 className="w-5 h-5" />
                                <span>{t('presale.success')}</span>
                            </div>
                        )}
                        {writeError && (
                            <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400">
                                <AlertCircle className="w-5 h-5" />
                                <span>{writeError.message.split("\n")[0]}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
