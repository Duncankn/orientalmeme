"use client";

import Navbar from "@/components/Navbar";
import { CONTRACTS } from "@/constants/contracts";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useState, useEffect } from "react";
import { parseEther, formatEther } from "viem";
import { Loader2, Coins, ArrowUpRight, ArrowDownLeft, Gift } from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";

export default function StakingPage() {
    const { t } = useLanguage();
    const { address } = useAccount();
    const [amount, setAmount] = useState("");
    const [activeTab, setActiveTab] = useState<"stake" | "unstake">("stake");

    // Reads
    const { data: stakedBalance, refetch: refetchStaked } = useReadContract({
        address: CONTRACTS.STAKING.address,
        abi: CONTRACTS.STAKING.abi,
        functionName: "stakedBalance",
        args: address ? [address] : undefined,
    });

    const { data: earned, refetch: refetchEarned } = useReadContract({
        address: CONTRACTS.STAKING.address,
        abi: CONTRACTS.STAKING.abi,
        functionName: "earned",
        args: address ? [address] : undefined,
    });

    const { data: totalStaked } = useReadContract({
        address: CONTRACTS.STAKING.address,
        abi: CONTRACTS.STAKING.abi,
        functionName: "totalStaked",
    });

    const { data: allowance, refetch: refetchAllowance } = useReadContract({
        address: CONTRACTS.LING.address,
        abi: CONTRACTS.LING.abi,
        functionName: "allowance",
        args: address ? [address, CONTRACTS.STAKING.address] : undefined,
    });

    // Writes
    const { writeContract, data: hash, isPending } = useWriteContract();
    const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
        hash,
    });

    const { writeContract: writeApprove, data: approveHash, isPending: isApprovePending } = useWriteContract();
    const { isLoading: isApproveConfirming, isSuccess: isApproveConfirmed } = useWaitForTransactionReceipt({
        hash: approveHash,
    });

    useEffect(() => {
        if (isConfirmed) {
            refetchStaked();
            refetchEarned();
            refetchAllowance();
            setAmount("");
        }
    }, [isConfirmed, refetchStaked, refetchEarned, refetchAllowance]);

    useEffect(() => {
        if (isApproveConfirmed) {
            refetchAllowance();
        }
    }, [isApproveConfirmed, refetchAllowance]);

    const isNeedsApproval = activeTab === "stake" && amount && allowance !== undefined && (parseEther(amount) > (allowance as bigint));

    const handleApprove = () => {
        if (!amount) return;
        writeApprove({
            address: CONTRACTS.LING.address,
            abi: CONTRACTS.LING.abi,
            functionName: "approve",
            args: [CONTRACTS.STAKING.address, parseEther(amount)],
        });
    };

    const handleAction = () => {
        if (!amount) return;
        if (activeTab === "stake") {
            // Approve logic would go here first in a real app, assuming approved for demo or add approve step
            writeContract({
                address: CONTRACTS.STAKING.address,
                abi: CONTRACTS.STAKING.abi,
                functionName: "stake",
                args: [parseEther(amount)],
            });
        } else {
            writeContract({
                address: CONTRACTS.STAKING.address,
                abi: CONTRACTS.STAKING.abi,
                functionName: "unstake",
                args: [parseEther(amount)],
            });
        }
    };

    const handleClaim = () => {
        writeContract({
            address: CONTRACTS.STAKING.address,
            abi: CONTRACTS.STAKING.abi,
            functionName: "claim",
        });
    };

    return (
        <main className="min-h-screen flex flex-col bg-background">
            <Navbar />

            <div className="flex-1 max-w-7xl mx-auto px-4 py-12 w-full">
                <h1 className="text-4xl font-bold mb-2">{t('staking.title')}</h1>
                <p className="text-subtext mb-12">{t('staking.subtitle')}</p>

                {/* Stats Cards */}
                <div className="grid md:grid-cols-3 gap-6 mb-12">
                    <div className="bg-surface border border-white/5 p-6 rounded-2xl">
                        <p className="text-subtext text-sm mb-2">{t('staking.totalStaked')}</p>
                        <p className="text-3xl font-bold font-mono">
                            {totalStaked ? formatEther(totalStaked as bigint) : "0.00"}
                        </p>
                    </div>
                    <div className="bg-surface border border-white/5 p-6 rounded-2xl">
                        <p className="text-subtext text-sm mb-2">{t('staking.apr')}</p>
                        <p className="text-3xl font-bold font-mono text-secondary">12.5%</p>
                    </div>
                    <div className="bg-surface border border-white/5 p-6 rounded-2xl">
                        <p className="text-subtext text-sm mb-2">{t('staking.rewardsDistributed')}</p>
                        <p className="text-3xl font-bold font-mono">250,000</p>
                    </div>
                </div>

                {/* Main Interaction Area */}
                <div className="grid md:grid-cols-2 gap-12">

                    {/* Staking Interface */}
                    <div className="bg-surface border border-white/10 rounded-3xl p-8">
                        <div className="flex gap-4 mb-8 p-1 bg-background/50 rounded-xl">
                            <button
                                onClick={() => setActiveTab("stake")}
                                className={`flex-1 py-3 rounded-lg font-bold transition-all ${activeTab === "stake"
                                    ? "bg-primary text-white shadow-lg"
                                    : "text-subtext hover:text-white"
                                    }`}
                            >
                                {t('staking.stake')}
                            </button>
                            <button
                                onClick={() => setActiveTab("unstake")}
                                className={`flex-1 py-3 rounded-lg font-bold transition-all ${activeTab === "unstake"
                                    ? "bg-primary text-white shadow-lg"
                                    : "text-subtext hover:text-white"
                                    }`}
                            >
                                {t('staking.unstake')}
                            </button>
                        </div>

                        <div className="mb-8">
                            <label className="block text-sm font-medium text-subtext mb-2">
                                {t('staking.amountTo')} {activeTab === "stake" ? t('staking.stake') : t('staking.unstake')}
                            </label>
                            <div className="relative">
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full bg-background border border-white/10 rounded-xl px-4 py-4 text-xl font-mono focus:outline-none focus:border-primary transition-colors"
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-subtext">$LING</span>
                            </div>
                        </div>

                        <button
                            onClick={isNeedsApproval ? handleApprove : handleAction}
                            disabled={!amount || isPending || isConfirming || isApproveConfirming || isApprovePending}
                            className="w-full bg-primary text-white font-bold py-4 rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isPending || isConfirming || isApprovePending || isApproveConfirming ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : activeTab === "stake" ? (
                                isNeedsApproval ? (
                                    t('staking.approve')
                                ) : (
                                    <>
                                        <ArrowUpRight className="w-5 h-5" /> {t('staking.stakeButton')}
                                    </>
                                )
                            ) : (
                                <>
                                    <ArrowDownLeft className="w-5 h-5" /> {t('staking.unstakeButton')}
                                </>
                            )}
                        </button>
                    </div>

                    {/* User Stats */}
                    <div className="space-y-6">
                        <div className="bg-surface border border-white/5 rounded-3xl p-8">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                                    <Coins className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <p className="text-subtext text-sm">{t('staking.yourStaked')}</p>
                                    <p className="text-2xl font-bold font-mono">
                                        {stakedBalance ? formatEther(stakedBalance as bigint) : "0.00"} $LING
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-surface border border-white/5 rounded-3xl p-8 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl -mr-16 -mt-16" />

                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                                    <Gift className="w-6 h-6 text-accent" />
                                </div>
                                <div>
                                    <p className="text-subtext text-sm">{t('staking.unclaimed')}</p>
                                    <p className="text-2xl font-bold font-mono text-accent">
                                        {earned ? formatEther(earned as bigint) : "0.00"} $LING
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={handleClaim}
                                disabled={isPending || isConfirming}
                                className="w-full bg-white/5 border border-white/10 text-white font-bold py-3 rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                            >
                                {t('staking.claim')}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </main >
    );
}
