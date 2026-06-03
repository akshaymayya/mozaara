"use client";

import React from "react";
import { ArrowLeft, Scale, ShieldAlert, BookOpen, Key } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="flex-1 flex flex-col bg-[#06070a] text-gray-100 min-h-screen">
      
      {/* ── SUBNAVBAR ── */}
      <div className="border-b border-zinc-900 bg-[#06070a]/90 backdrop-blur px-6 py-4 text-[10px] font-mono text-zinc-400">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <a href="/" className="hover:text-white transition flex items-center gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" /> Return Dashboard
          </a>
          <span className="text-violet-400 font-bold uppercase tracking-widest text-[8px]">Legal Dossier: Terms of Service</span>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <main className="max-w-3xl mx-auto px-6 py-20 space-y-12">
        
        {/* Header Block */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/40 border border-violet-900/40 text-violet-300 text-[8px] font-mono tracking-widest uppercase">
            <Scale className="w-3 h-3 text-violet-400" /> REGULATORY STANDARDS
          </div>
          <h1 className="text-3xl md:text-5xl font-mono font-extrabold tracking-tight text-white uppercase">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs font-mono text-zinc-500">
            Last Updated: May 2026 | Catifaal Solutions Private Limited
          </p>
        </section>

        {/* Terms Body */}
        <div className="space-y-8 font-mono text-[10px] leading-relaxed text-zinc-400">
          
          <div className="editorial-card p-8 space-y-4 text-xs font-sans">
            <h2 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <ShieldAlert className="w-4 h-4 text-violet-400" /> 1. No Financial or Investment Advice
            </h2>
            <p className="leading-relaxed">
              The Mozaara real estate platform, including its pro-forma deal underwriters, cap rate solvers, composite risk scorer, and Dienstag macro indicators, provides informational data points. It does **not** constitute legal, real estate, or investment advice. Catifaal makes no warranty on financial yield calculations or upcoming municipal plans. Users should verify details via official government survey deeds and municipal portals.
            </p>
          </div>

          <div className="editorial-card p-8 space-y-4 text-xs font-sans">
            <h2 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <Key className="w-4 h-4 text-violet-400" /> 2. Access Gating &amp; Waitlist Intent
            </h2>
            <p className="leading-relaxed">
              We are actively validating demand parameters for our premium tiers. Waitlist registration does not guarantee immediate platform provisioning or subsequent contract prices. We reserve the right to restrict access, cancel registrations, or change pricing tiers prior to launching the final production payment gateway.
            </p>
          </div>

          <div className="editorial-card p-8 space-y-4 text-xs font-sans">
            <h2 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <BookOpen className="w-4 h-4 text-violet-400" /> 3. Data Licensing &amp; Copyrights
            </h2>
            <p className="leading-relaxed">
              All proprietary calculations, weighted risk grading logic, comparable report layout templates, and standalone WebGL geofencing graphics are protected by copyright law under Catifaal Solutions Private Limited. You may not scrape, redistribute, or reverse engineer any backend serverless calculation engines or GIS vector layers.
            </p>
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
