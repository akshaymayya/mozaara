"use client";

import React from "react";
import { ArrowLeft, Sparkles, ShieldAlert, Award, Compass } from "lucide-react";
import { BrandLogo } from "../../components/layout/BrandLogo";

export default function AboutUsPage() {
  return (
    <div className="flex-1 flex flex-col bg-[#06070a] text-gray-100 min-h-screen">
      
      {/* ── SUBNAVBAR ── */}
      <div className="border-b border-zinc-900 bg-[#06070a]/90 backdrop-blur px-6 py-4 text-[10px] font-mono text-zinc-400">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <a href="/" className="hover:text-white transition flex items-center gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" /> Return Dashboard
          </a>
          <span className="text-violet-400 font-bold uppercase tracking-widest text-[8px]">Corporate Dossier: About Catifaal</span>
        </div>
      </div>

      {/* ── ABOUT DETAILS ── */}
      <main className="max-w-3xl mx-auto px-6 py-20 space-y-16">
        
        {/* Header Block */}
        <section className="text-center space-y-6">
          <div className="flex justify-center">
            <BrandLogo variant="hero" />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/40 border border-violet-900/40 text-violet-300 text-[8px] font-mono tracking-widest uppercase">
            <Sparkles className="w-3 h-3 text-violet-400" /> THE CATIFAAL STANDARD
          </div>
          <h1 className="text-3xl md:text-5xl font-mono font-extrabold tracking-tight text-white uppercase">
            About Catifaal
          </h1>
          <p className="text-xs font-mono text-zinc-400 max-w-lg mx-auto leading-relaxed">
            The catalyst functioning to make small and mid-sized commercial real estate moves faster, smarter, and further.
          </p>
        </section>

        {/* Narrative sections */}
        <div className="space-y-12 font-mono text-[11px] leading-relaxed text-zinc-300">
          
          <div className="editorial-card p-8 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <Compass className="w-4 h-4 text-violet-400" /> What's in the Name?
            </h2>
            <p className="text-xs font-sans text-zinc-400 leading-relaxed pt-2">
              <strong>Catifaal</strong> is not random. It represents the perfect synthesis of catalysis and operation:
            </p>
            <ul className="space-y-3.5 pl-4 pt-2">
              <li className="flex items-start gap-2">
                <span className="text-violet-400 font-bold">Cati</span>
                <span className="text-zinc-500">— shortened from <strong className="text-zinc-300">catalyst</strong>. The substance that makes reactions happen faster without being consumed.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-400 font-bold">Faal</span>
                <span className="text-zinc-500">— our own word meaning <strong className="text-zinc-300">function</strong>.</span>
              </li>
            </ul>
            <p className="text-xs font-sans text-zinc-400 leading-relaxed pt-2">
              That's exactly what we are. We don't take over your business. We function as the catalyst that makes your commercial real estate and systems move faster, smarter, and further.
            </p>
          </div>

          <div className="editorial-card p-8 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <ShieldAlert className="w-4 h-4 text-emerald-400" /> Where It Started
            </h2>
            <p className="font-sans text-zinc-400 text-xs leading-relaxed pt-2">
              During the pandemic, our founder <strong>Akshay S Mayya</strong> was doing graphic design, learning the craft and figuring out one project at a time. After pre-university, he shifted to UI/UX and web development. But a different challenge caught his attention.
            </p>
            <p className="font-sans text-zinc-400 text-xs leading-relaxed">
              Small and mid-sized business owners around him were struggling with systems meant to help them—specifically the **GeM Portal** (Government e-Marketplace). It was sitting unused by the very people it was built for because owners did not know how to register, track tenders, or place bids.
            </p>
            <p className="font-sans text-zinc-400 text-xs leading-relaxed">
              Akshay learned the system inside out, started registering businesses on GeM, and placed tenders on their behalf, charging a simple, fair 1–2% fee on contracts secured.
            </p>
          </div>

          <div className="editorial-card p-8 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <Award className="w-4 h-4 text-amber-400" /> From One to Four
            </h2>
            <p className="font-sans text-zinc-400 text-xs leading-relaxed pt-2">
              What started as a solo effort is now a dedicated **team of four**—each carrying the same agenda: no shortcuts, no noise, just work that actually moves the needle for institutional and mid-sized companies.
            </p>
            <p className="font-sans text-zinc-400 text-xs leading-relaxed">
              We started by providing digital services, and we are now shifting toward building—creating real estate software like Mozaara that solves real problems for the businesses we serve. We want to be known by what we build, what we fix, and what we make possible for our partners.
            </p>
            <span className="block text-violet-400 font-bold pt-4 text-center">THAT IS THE CATIFAAL STANDARD.</span>
          </div>

        </div>

      </main>

      {/* ── FOOTER ── */}
      <footer className="border-t border-zinc-900 bg-[#040507] py-8 text-center text-[10px] font-mono text-zinc-600">
        <p className="font-bold text-zinc-500">Catifaal Solutions Private Limited — Bangalore, Karnataka</p>
      </footer>

    </div>
  );
}
