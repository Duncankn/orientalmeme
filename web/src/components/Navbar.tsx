"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import AuthModal from "@/components/AuthModal";
import { User, LogOut, CreditCard, Plus } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import PricingModal from "@/components/PricingModal";

export default function Navbar() {
    const { user, logout, loginWallet } = useAuth();
    const { t, locale, setLocale } = useLanguage();
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [isPricingOpen, setIsPricingOpen] = useState(false);
    const { address, isConnected } = useAccount();

    // Auto-login when Wallet connects
    useEffect(() => {
        if (isConnected && address && !user) {
            loginWallet(address).catch(console.error);
        }
    }, [isConnected, address, user, loginWallet]);

    const toggleLanguage = () => {
        setLocale(locale === 'zh' ? 'en' : 'zh');
    };

    return (
        <>
            <nav className="bg-orientalGreen w-full z-20 top-0 start-0 border-b border-white/10 shadow-[0_4px_20px_rgba(60,113,103,0.15)]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        {/* Logo Area */}
                        <div className="flex-shrink-0">
                            <Link href="/" className="text-2xl font-bold text-white tracking-wider">
                                OMMU
                            </Link>
                        </div>

                        {/* Navigation Links */}
                        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/80">
                            <Link href="/tge" className="hover:text-white transition-colors">
                                {t('nav.presale')}
                            </Link>
                            <Link href="/staking" className="hover:text-white transition-colors">
                                {t('nav.staking')}
                            </Link>
                            <Link href="/oracle" className="hover:text-white transition-colors">
                                {t('nav.oracle')}
                            </Link>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-4">
                            {/* Language Switcher */}
                            <button
                                onClick={toggleLanguage}
                                className="text-sm font-medium text-white/80 hover:text-white hover:border-white/40 transition-colors border border-white/20 px-3 py-1 rounded-md"
                            >
                                {locale === 'zh' ? 'EN' : '繁'}
                            </button>

                            {/* Wallet Connect Button (Always Visible) */}
                            <ConnectButton
                                showBalance={false}
                                accountStatus={{
                                    smallScreen: 'avatar',
                                    largeScreen: 'full',
                                }}
                                label={t('nav.connect')}
                            />

                            {/* Divider if not logged in or if logged in (visual separation) */}
                            <div className="h-6 w-px bg-white/10 hidden md:block"></div>

                            {user ? (
                                <div className="flex items-center gap-4 bg-white/10 px-4 py-2 rounded-lg border border-white/10">
                                    <div className="flex flex-col items-end">
                                        <span className="text-xs text-white/70 flex items-center gap-1">
                                            <CreditCard className="w-3 h-3" /> {t('nav.credits')}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-white font-bold">{user.credits}</span>
                                            <button
                                                onClick={() => setIsPricingOpen(true)}
                                                className="bg-white/20 hover:bg-white/30 text-white rounded p-0.5 transition-colors"
                                                title="Top Up"
                                            >
                                                <Plus className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="h-8 w-px bg-white/10"></div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-white max-w-[100px] truncate hidden md:inline">
                                                {user.email ? t('nav.emailUser') : t('nav.walletUser')}
                                            </span>
                                            {user.isFreeTrialUsed && user.credits === 0 && (
                                                <span className="text-[10px] text-red-200">{t('nav.trialUsed')}</span>
                                            )}
                                        </div>
                                        <button
                                            onClick={logout}
                                            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/80 hover:text-white"
                                            title={t('nav.logout')}
                                        >
                                            <LogOut className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setIsAuthOpen(true)}
                                    className="bg-white text-orientalGreen font-bold px-6 py-2.5 rounded-lg hover:bg-white/90 transition-all text-sm flex items-center gap-2 shadow-lg shadow-black/10"
                                >
                                    <User className="w-4 h-4" />
                                    {t('nav.signIn')}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </nav>
            <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
            <PricingModal isOpen={isPricingOpen} onClose={() => setIsPricingOpen(false)} />
        </>
    );
}

