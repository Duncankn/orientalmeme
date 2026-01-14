"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Send, Sparkles, User, Bot, Loader2, Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import PricingModal from "@/components/PricingModal";
import AuthModal from "@/components/AuthModal";

export default function OraclePage() {
    const [formData, setFormData] = useState({
        year: 1990,
        month: 1,
        day: 1,
        hour: 12,
        minute: 0,
    });
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Chat State
    const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
    const [question, setQuestion] = useState("");
    const [chatLoading, setChatLoading] = useState(false);

    // Auth & Modals
    const { user, token, refreshUser } = useAuth();
    const [isPricingOpen, setIsPricingOpen] = useState(false);
    const [isAuthOpen, setIsAuthOpen] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: parseInt(e.target.value),
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setResult(null);
        setMessages([]); // Reset chat on new calculation

        try {
            const response = await fetch("http://localhost:3001/api/bazi", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error("Failed to fetch Bazi data");
            }

            const data = await response.json();
            setResult(data);
        } catch (err: any) {
            setError(err.message || "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleChat = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!question.trim()) return;

        // AUTH CHECK
        if (!user) {
            setIsAuthOpen(true);
            return;
        }

        const currentQuestion = question;
        setQuestion("");
        setMessages(prev => [...prev, { role: 'user', content: currentQuestion }]);
        setChatLoading(true);

        try {
            const response = await fetch("http://localhost:3001/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    question: currentQuestion,
                    ...formData
                }),
            });

            if (response.status === 402) {
                // Payment Required
                setMessages(prev => [...prev, { role: 'assistant', content: "You have used your free question (or have insufficient credits). Please upgrade to continue consulting the Oracle." }]);
                setIsPricingOpen(true);
                setChatLoading(false);
                return;
            }

            if (!response.ok) throw new Error("API Error");

            const data = await response.json();

            setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
            // Refresh user credits in background to update Navbar
            refreshUser();
        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, { role: 'assistant', content: "The Oracle is silent at the moment. Please try again later." }]);
        } finally {
            setChatLoading(false);
        }
    };

    return (
        <div className="flex h-screen flex-col bg-background text-white overflow-hidden">
            <Navbar />

            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar: Calculator & Bazi Results */}
                <aside className="w-[400px] flex-shrink-0 border-r border-white/10 bg-surface/50 overflow-y-auto p-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] flex flex-col items-center">
                    <div className="w-full max-w-sm">
                        <h2 className="text-xl font-bold mb-6 text-primary flex items-center justify-center gap-2">
                            <Sparkles className="w-5 h-5" /> Bazi Calculator
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4 mb-8">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-subtext mb-1 text-center">Year</label>
                                    <input
                                        type="number"
                                        name="year"
                                        value={formData.year}
                                        onChange={handleChange}
                                        className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary text-sm text-center"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-subtext mb-1 text-center">Month</label>
                                    <input
                                        type="number"
                                        name="month"
                                        value={formData.month}
                                        onChange={handleChange}
                                        className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary text-sm text-center"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-subtext mb-1 text-center">Day</label>
                                    <input
                                        type="number"
                                        name="day"
                                        value={formData.day}
                                        onChange={handleChange}
                                        className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary text-sm text-center"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-subtext mb-1 text-center">Hour</label>
                                    <input
                                        type="number"
                                        name="hour"
                                        value={formData.hour}
                                        onChange={handleChange}
                                        className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary text-sm text-center"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-subtext mb-1 text-center">Minute</label>
                                    <input
                                        type="number"
                                        name="minute"
                                        value={formData.minute}
                                        onChange={handleChange}
                                        className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary text-sm text-center"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary text-background font-bold py-2.5 rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                {loading ? "Calculating..." : "Calculate Destiny"}
                            </button>
                        </form>

                        {error && (
                            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm text-center">
                                {error}
                            </div>
                        )}

                        {result && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-top-4">
                                <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                                    <h3 className="text-sm font-bold mb-3 text-secondary uppercase tracking-wider text-center">Your Bazi Chart</h3>
                                    <div className="grid grid-cols-4 gap-2 text-center">
                                        <div>
                                            <div className="text-[10px] text-subtext uppercase">Year</div>
                                            <div className="text-lg font-bold font-serif">{result.bazi[0]}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-subtext uppercase">Month</div>
                                            <div className="text-lg font-bold font-serif">{result.bazi[1]}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-subtext uppercase">Day</div>
                                            <div className="text-lg font-bold font-serif">{result.bazi[2]}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-subtext uppercase">Hour</div>
                                            <div className="text-lg font-bold font-serif">{result.bazi[3]}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                                    <h3 className="text-sm font-bold mb-3 text-secondary uppercase tracking-wider text-center">Five Elements</h3>
                                    <div className="grid grid-cols-5 gap-2 text-center text-xs">
                                        {Object.entries(result.wuxingStats).map(([element, count]: [string, any]) => (
                                            <div key={element} className="flex flex-col items-center">
                                                <span className="text-subtext mb-1">{element}</span>
                                                <span className={`font-bold w-6 h-6 flex items-center justify-center rounded-full ${count === 0 ? 'bg-white/5 text-subtext' : 'bg-primary/20 text-primary'}`}>
                                                    {count}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                                    <h3 className="text-sm font-bold mb-2 text-secondary uppercase tracking-wider text-center">Day Master</h3>
                                    <div className="flex items-center justify-center gap-2">
                                        <span className="text-2xl font-bold font-serif">{result.dayMaster.stem}</span>
                                        <span className="text-subtext">({result.dayMaster.element})</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </aside>

                {/* Main Content: Chat Interface */}
                <main className="flex-1 flex flex-col relative bg-[url('/grid.svg')] bg-center h-full">
                    {/* Chat History Container - Flex 1 to take available space */}
                    <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 p-6 min-h-0">
                        <div className="max-w-4xl mx-auto w-full space-y-6">
                            {!result ? (
                                <div className="h-full flex flex-col items-center justify-center text-center p-12 text-subtext min-h-[50vh]">
                                    <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6">
                                        <Sparkles className="w-12 h-12 opacity-50" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-white mb-2">The Oracle Awaits</h2>
                                    <p className="max-w-md">Calculate your Bazi chart in the sidebar to awaken the AI Oracle and reveal your destiny.</p>
                                </div>
                            ) : (
                                <>
                                    {messages.length === 0 && (
                                        <div className="text-center py-12 text-subtext">
                                            <p>Ask the Oracle about your career, relationships, or fortune...</p>
                                        </div>
                                    )}

                                    {messages.map((msg, idx) => (
                                        <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                            {msg.role === 'assistant' && (
                                                <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                                                    <Bot className="w-5 h-5 text-accent" />
                                                </div>
                                            )}
                                            <div className={`max-w-[80%] rounded-2xl p-4 ${msg.role === 'user'
                                                ? 'bg-primary text-background rounded-tr-none'
                                                : 'bg-surface border border-white/10 rounded-tl-none'
                                                }`}>
                                                <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                                            </div>
                                            {msg.role === 'user' && (
                                                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                                                    <User className="w-5 h-5 text-white" />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    {chatLoading && (
                                        <div className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                                                <Bot className="w-5 h-5 text-accent" />
                                            </div>
                                            <div className="bg-surface border border-white/10 rounded-2xl p-4 rounded-tl-none flex items-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin text-subtext" />
                                                <span className="text-subtext text-sm">Consulting the stars...</span>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    {/* Chat Input Area - Fixed at bottom */}
                    <div className="p-6 border-t border-white/10 bg-background z-50 flex-shrink-0">
                        <div className="max-w-4xl mx-auto w-full">
                            <form onSubmit={handleChat} className="flex gap-4 relative">
                                <input
                                    type="text"
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                    placeholder={!result ? "Calculate Bazi to unlock the Oracle..." : "Ask a question about your reading..."}
                                    className="flex-1 !bg-white border border-gray-200 rounded-xl px-4 py-3 !text-black placeholder:text-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary pl-4 pr-12 disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors !opacity-100 selection:bg-primary selection:text-background"
                                    style={{ backgroundColor: '#ffffff', color: '#000000', opacity: 1 }}
                                    disabled={!result || chatLoading}
                                />
                                <button
                                    type="submit"
                                    disabled={!result || !question.trim() || chatLoading}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 !bg-primary text-background rounded-lg hover:bg-primary/90 transition-all disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
                                    style={{ backgroundColor: '#00ffc8' }}
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </form>
                        </div>
                    </div>
                </main>
            </div>
            <PricingModal isOpen={isPricingOpen} onClose={() => setIsPricingOpen(false)} />
            <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
        </div>
    );
}
