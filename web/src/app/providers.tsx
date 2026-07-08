"use client";

import {
    RainbowKitProvider,
    getDefaultConfig,
} from "@rainbow-me/rainbowkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { bscTestnet } from "wagmi/chains";
import { GoogleOAuthProvider } from '@react-oauth/google';
import { LanguageProvider } from '@/context/LanguageContext';
import { AuthProvider } from '@/context/AuthContext';

const config = getDefaultConfig({
    appName: "Oriental Meme Metaphysics",
    projectId: "YOUR_PROJECT_ID", // User needs to provide this or use existing
    chains: [bscTestnet],
    ssr: true,
});

const queryClient = new QueryClient();
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
                <RainbowKitProvider>
                    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                        <LanguageProvider>
                            <AuthProvider>
                                {children}
                            </AuthProvider>
                        </LanguageProvider>
                    </GoogleOAuthProvider>
                </RainbowKitProvider>
            </QueryClientProvider>
        </WagmiProvider>
    );
}
