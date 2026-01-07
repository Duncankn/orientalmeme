"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";

export default function SBTPage() {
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

    return (
        <main className="flex min-h-screen flex-col bg-background text-white">
            <Navbar />
            <div className="flex-1 flex flex-col items-center justify-center p-8">
                <h1 className="text-4xl font-bold mb-8 text-primary">Mint Your SBT</h1>
                <div className="w-full max-w-md bg-surface p-8 rounded-3xl border border-white/10">
                    <h2 className="text-2xl font-bold mb-6">Calculate Your Bazi</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-subtext mb-1">Year</label>
                                <input
                                    type="number"
                                    name="year"
                                    value={formData.year}
                                    onChange={handleChange}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-subtext mb-1">Month</label>
                                <input
                                    type="number"
                                    name="month"
                                    value={formData.month}
                                    onChange={handleChange}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-subtext mb-1">Day</label>
                                <input
                                    type="number"
                                    name="day"
                                    value={formData.day}
                                    onChange={handleChange}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-subtext mb-1">Hour</label>
                                <input
                                    type="number"
                                    name="hour"
                                    value={formData.hour}
                                    onChange={handleChange}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-subtext mb-1">Minute</label>
                                <input
                                    type="number"
                                    name="minute"
                                    value={formData.minute}
                                    onChange={handleChange}
                                    className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary text-background font-bold py-3 rounded-xl hover:bg-primary/90 transition-all mt-6 disabled:opacity-50"
                        >
                            {loading ? "Calculating..." : "Calculate"}
                        </button>
                    </form>

                    {error && (
                        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm">
                            {error}
                        </div>
                    )}

                    {result && (
                        <div className="mt-8 space-y-4">
                            <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                                <h3 className="text-lg font-bold mb-2 text-primary">Bazi Chart</h3>
                                <div className="grid grid-cols-4 gap-2 text-center">
                                    <div>
                                        <div className="text-xs text-subtext">Year</div>
                                        <div className="text-xl font-bold">{result.bazi[0]}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-subtext">Month</div>
                                        <div className="text-xl font-bold">{result.bazi[1]}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-subtext">Day</div>
                                        <div className="text-xl font-bold">{result.bazi[2]}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-subtext">Hour</div>
                                        <div className="text-xl font-bold">{result.bazi[3]}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                                <h3 className="text-lg font-bold mb-2 text-primary">Five Elements</h3>
                                <div className="grid grid-cols-5 gap-2 text-center text-sm">
                                    {Object.entries(result.wuxingStats).map(([element, count]: [string, any]) => (
                                        <div key={element} className="flex flex-col items-center">
                                            <span className="text-subtext">{element}</span>
                                            <span className="font-bold text-white">{count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                                <h3 className="text-lg font-bold mb-2 text-primary">Day Master</h3>
                                <div className="text-center">
                                    <span className="text-xl font-bold">{result.dayMaster.stem}</span>
                                    <span className="text-subtext ml-2">({result.dayMaster.element})</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
