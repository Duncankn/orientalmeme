"use client";

import Navbar from "@/components/Navbar";
import { Wallet, Search, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-32 relative overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="/hero-bg.jpg"
            alt="Hero Background"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-background/40" /> {/* Overlay for better text readability */}
        </div>

        {/* Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] -z-10" />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 text-white">
            Enter the Oriental Meme <br /> Metaphysics Universe
          </h1>
          <p className="text-xl text-subtext max-w-2xl mb-10 font-light">
            Forge your digital destiny and discover your cosmic blueprint.
          </p>

          <button className="bg-primary text-background font-bold px-8 py-4 rounded-full hover:bg-primary/90 transition-all shadow-[0_0_30px_rgba(0,240,255,0.3)] text-lg">
            Connect Wallet to Begin
          </button>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-24 px-4 max-w-7xl mx-auto w-full">
        <div className="mb-16">
          <h2 className="text-2xl font-serif italic text-white mb-2">Mint Your 本命星盤 (Soul-bound Token)</h2>
          <h3 className="text-4xl font-bold text-white">A Three-Step Journey to Your Digital Soul</h3>
          <p className="text-subtext mt-4">Follow this path to claim your soul-bound token, a permanent reflection of your digital self.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="bg-surface border border-white/5 p-10 rounded-3xl hover:border-primary/30 transition-all group">
            <div className="w-12 h-12 mb-8 text-primary">
              <Wallet className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold mb-3 text-white">1. Connect Wallet</h4>
            <p className="text-subtext leading-relaxed">Securely link your Web3 wallet to begin your metaphysical journey.</p>
          </div>

          {/* Step 2 */}
          <div className="bg-surface border border-white/5 p-10 rounded-3xl hover:border-primary/30 transition-all group">
            <div className="w-12 h-12 mb-8 text-primary">
              <Search className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold mb-3 text-white">2. Discover Your Chart</h4>
            <p className="text-subtext leading-relaxed">Answer metaphysical questions to generate your unique star chart.</p>
          </div>

          {/* Step 3 */}
          <div className="bg-surface border border-white/5 p-10 rounded-3xl hover:border-primary/30 transition-all group">
            <div className="w-12 h-12 mb-8 text-primary">
              <Sparkles className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold mb-3 text-white">3. Mint Your SBT</h4>
            <p className="text-subtext leading-relaxed">Claim your unique and non-transferable Soul-Bound Token.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
