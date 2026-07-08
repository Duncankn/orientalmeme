"use client";

import Navbar from "@/components/Navbar";
import { Wallet, Search, Sparkles, Cpu, Shield, Coins, Compass } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function Home() {
  const { t } = useLanguage();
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
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orientalGreen/20 rounded-full blur-[120px] -z-10" />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 text-white text-center">
            {t('home.hero_title')}
          </h1>
          <p className="text-xl text-subtext max-w-2xl mb-10 font-light text-center">
            {t('home.hero_subtitle')}
          </p>

          <button className="bg-orientalGreen text-white font-bold px-8 py-4 rounded-full hover:bg-orientalGreen/90 transition-all shadow-[0_0_30px_rgba(60,113,103,0.4)] text-lg">
            {t('home.startJourney')}
          </button>
        </div>
      </section>

      {/* About the Project / Cosmic Pillars Section */}
      <section className="py-24 px-4 bg-surface/30 border-y border-white/5 relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-orientalGreen/10 rounded-full blur-[100px] -z-10" />

        <div className="max-w-7xl mx-auto w-full">
          <div className="mb-16 text-center">
            <h2 className="text-2xl font-serif italic text-orientalGreen mb-2">{t('home.features')}</h2>
            <h3 className="text-4xl font-bold text-white mb-4">{t('home.about_title')}</h3>
            <p className="text-subtext max-w-2xl mx-auto">{t('home.about_subtitle')}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Pillar 1: AI Bazi Oracle */}
            <div className="bg-surface/50 border border-white/5 p-8 rounded-3xl hover:border-orientalGreen/40 hover:shadow-[0_0_20px_rgba(60,113,103,0.15)] transition-all duration-300 group flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 mb-6 rounded-2xl bg-orientalGreen/10 flex items-center justify-center text-orientalGreen group-hover:scale-110 transition-transform duration-300">
                  <Cpu className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold mb-3 text-white">{t('home.pillar1_title')}</h4>
                <p className="text-subtext text-sm leading-relaxed">{t('home.pillar1_desc')}</p>
              </div>
            </div>

            {/* Pillar 2: Soul-bound SBT */}
            <div className="bg-surface/50 border border-white/5 p-8 rounded-3xl hover:border-orientalGreen/40 hover:shadow-[0_0_20px_rgba(60,113,103,0.15)] transition-all duration-300 group flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 mb-6 rounded-2xl bg-orientalGreen/10 flex items-center justify-center text-orientalGreen group-hover:scale-110 transition-transform duration-300">
                  <Shield className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold mb-3 text-white">{t('home.pillar2_title')}</h4>
                <p className="text-subtext text-sm leading-relaxed">{t('home.pillar2_desc')}</p>
              </div>
            </div>

            {/* Pillar 3: Altar of Fortune */}
            <div className="bg-surface/50 border border-white/5 p-8 rounded-3xl hover:border-orientalGreen/40 hover:shadow-[0_0_20px_rgba(60,113,103,0.15)] transition-all duration-300 group flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 mb-6 rounded-2xl bg-orientalGreen/10 flex items-center justify-center text-orientalGreen group-hover:scale-110 transition-transform duration-300">
                  <Coins className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold mb-3 text-white">{t('home.pillar3_title')}</h4>
                <p className="text-subtext text-sm leading-relaxed">{t('home.pillar3_desc')}</p>
              </div>
            </div>

            {/* Pillar 4: Metaphysical Memes */}
            <div className="bg-surface/50 border border-white/5 p-8 rounded-3xl hover:border-orientalGreen/40 hover:shadow-[0_0_20px_rgba(60,113,103,0.15)] transition-all duration-300 group flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 mb-6 rounded-2xl bg-orientalGreen/10 flex items-center justify-center text-orientalGreen group-hover:scale-110 transition-transform duration-300">
                  <Compass className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold mb-3 text-white">{t('home.pillar4_title')}</h4>
                <p className="text-subtext text-sm leading-relaxed">{t('home.pillar4_desc')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-24 px-4 max-w-7xl mx-auto w-full">
        <div className="mb-16">
          <h2 className="text-2xl font-serif italic text-orientalGreen mb-2">{t('home.steps_title')}</h2>
          <h3 className="text-4xl font-bold text-white">{t('home.steps_subtitle')}</h3>
          <p className="text-subtext mt-4">{t('home.steps_desc')}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="bg-surface border border-white/5 p-10 rounded-3xl hover:border-orientalGreen/40 hover:shadow-[0_0_20px_rgba(60,113,103,0.1)] transition-all group">
            <div className="w-12 h-12 mb-8 text-orientalGreen">
              <Wallet className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold mb-3 text-white">{t('home.step1_title')}</h4>
            <p className="text-subtext leading-relaxed">{t('home.step1_desc')}</p>
          </div>

          {/* Step 2 */}
          <div className="bg-surface border border-white/5 p-10 rounded-3xl hover:border-orientalGreen/40 hover:shadow-[0_0_20px_rgba(60,113,103,0.1)] transition-all group">
            <div className="w-12 h-12 mb-8 text-orientalGreen">
              <Search className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold mb-3 text-white">{t('home.step2_title')}</h4>
            <p className="text-subtext leading-relaxed">{t('home.step2_desc')}</p>
          </div>

          {/* Step 3 */}
          <div className="bg-surface border border-white/5 p-10 rounded-3xl hover:border-orientalGreen/40 hover:shadow-[0_0_20px_rgba(60,113,103,0.1)] transition-all group">
            <div className="w-12 h-12 mb-8 text-orientalGreen">
              <Sparkles className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold mb-3 text-white">{t('home.step3_title')}</h4>
            <p className="text-subtext leading-relaxed">{t('home.step3_desc')}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
