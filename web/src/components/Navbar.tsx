"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function Navbar() {
    return (
        <nav className="bg-neutral-primary w-full z-20 top-0 start-0 border-b border-default">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    {/* Logo Area */}
                    <div className="flex-shrink-0">
                        <Link href="/" className="text-2xl font-bold text-white tracking-wider">
                            OMMU
                        </Link>
                    </div>

                    {/* Navigation Links */}
                    <div className="hidden md:flex items-center gap-8 text-sm font-medium text-subtext">
                        <Link href="/tge" className="hover:text-white transition-colors">
                            Presale
                        </Link>
                        <Link href="/staking" className="hover:text-white transition-colors">
                            Staking
                        </Link>
                        <Link href="/sbt" className="hover:text-white transition-colors">
                            SBT
                        </Link>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-4">
                        <ConnectButton.Custom>
                            {({
                                account,
                                chain,
                                openAccountModal,
                                openChainModal,
                                openConnectModal,
                                authenticationStatus,
                                mounted,
                            }) => {
                                const ready = mounted && authenticationStatus !== 'loading';
                                const connected =
                                    ready &&
                                    account &&
                                    chain &&
                                    (!authenticationStatus ||
                                        authenticationStatus === 'authenticated');

                                return (
                                    <div
                                        {...(!ready && {
                                            'aria-hidden': true,
                                            'style': {
                                                opacity: 0,
                                                pointerEvents: 'none',
                                                userSelect: 'none',
                                            },
                                        })}
                                    >
                                        {(() => {
                                            if (!connected) {
                                                return (
                                                    <button onClick={openConnectModal} type="button" className="bg-primary text-background font-bold px-6 py-2.5 rounded-lg hover:bg-primary/90 transition-all text-sm">
                                                        Connect Wallet
                                                    </button>
                                                );
                                            }
                                            if (chain.unsupported) {
                                                return (
                                                    <button onClick={openChainModal} type="button" className="bg-red-500 text-white font-bold px-6 py-2.5 rounded-lg hover:bg-red-600 transition-all text-sm">
                                                        Wrong network
                                                    </button>
                                                );
                                            }
                                            return (
                                                <div style={{ display: 'flex', gap: 12 }}>
                                                    <button
                                                        onClick={openAccountModal}
                                                        type="button"
                                                        className="bg-primary border border-primary text-white font-bold px-6 py-2.5 rounded-lg hover:bg-primary/90 transition-all text-sm"
                                                    >
                                                        {account.displayName}
                                                    </button>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                );
                            }}
                        </ConnectButton.Custom>
                    </div>
                </div>
            </div>
        </nav>
    );
}
