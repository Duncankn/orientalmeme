'use client';
import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';

// API BASE URL
const API_URL = 'http://localhost:3001';

export default function PricingModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const { token, refreshUser } = useAuth();
    const [mode, setMode] = useState<'fiat' | 'crypto'>('fiat');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleStripe = async (packageId: string) => {
        try {
            setLoading(true);
            const res = await axios.post(`${API_URL}/payment/create-stripe-session`,
                { packageId },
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
        // Prompt user to send USDT to Treasury
        // Then ask for TxHash
        // This is a simplified UX for the prototype
        const amount = packageId === '1_question' ? '9.9 USDT' : '99 USDT';
        const treasury = '0x71C...76F'; // Display full address in real UI

        const txHash = prompt(`Please send ${amount} to ${treasury} and paste TxHash here:`);
        if (!txHash) return;

        try {
            setLoading(true);
            const res = await axios.post(`${API_URL}/payment/verify-crypto`,
                { txHash, chainId: 11155111 }, // Sepolia ID
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (res.data.success) {
                alert(`Success! You now have ${res.data.credits} credits.`);
                await refreshUser();
                onClose();
            }
        } catch (err) {
            alert('Verification failed. Invalid Hash or transaction not found yet.');
        } finally {
            setLoading(false);
        }
    };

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
                        Crypto (USDT)
                    </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Card 1 */}
                    <div className="bg-black/40 border border-zinc-800 rounded-xl p-6 hover:border-purple-500/50 transition-colors">
                        <h3 className="text-xl font-bold text-white mb-2">Seeker</h3>
                        <div className="text-3xl font-bold text-purple-400 mb-4">
                            {mode === 'fiat' ? 'HKD$88' : '9.9 USDT'}
                        </div>
                        <ul className="text-zinc-400 text-sm space-y-2 mb-6">
                            <li>• 1 Oracle Question</li>
                            <li>• Detailed Bazi Analysis</li>
                            <li>• Immediate Insight</li>
                        </ul>
                        <button
                            onClick={() => mode === 'fiat' ? handleStripe('1_question') : handleCrypto('1_question')}
                            disabled={loading}
                            className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-lg transition-colors"
                        >
                            Select
                        </button>
                    </div>

                    {/* Card 2 */}
                    <div className="bg-gradient-to-b from-purple-900/20 to-black border border-purple-500/30 rounded-xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-purple-600 text-xs font-bold px-3 py-1 rounded-bl-lg">BEST VALUE</div>
                        <h3 className="text-xl font-bold text-white mb-2">Master</h3>
                        <div className="text-3xl font-bold text-purple-400 mb-4">
                            {mode === 'fiat' ? 'HKD$888' : '99 USDT'}
                        </div>
                        <ul className="text-zinc-400 text-sm space-y-2 mb-6">
                            <li>• 12 Oracle Questions</li>
                            <li>• Complete Destiny Map</li>
                            <li>• Priority Processing</li>
                        </ul>
                        <button
                            onClick={() => mode === 'fiat' ? handleStripe('12_questions') : handleCrypto('12_questions')}
                            disabled={loading}
                            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-purple-900/20"
                        >
                            Select
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
