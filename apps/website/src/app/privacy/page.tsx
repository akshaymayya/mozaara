"use client";

import React from "react";
import { ArrowLeft, Shield, Lock, FileText, CheckCircle } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="flex-1 flex flex-col bg-[#06070a] text-gray-100 min-h-screen">
      
      {/* ── SUBNAVBAR ── */}
      <div className="border-b border-zinc-900 bg-[#06070a]/90 backdrop-blur px-6 py-4 text-[10px] font-mono text-zinc-400">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <a href="/" className="hover:text-white transition flex items-center gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" /> Return Dashboard
          </a>
          <span className="text-violet-400 font-bold uppercase tracking-widest text-[8px]">Legal Dossier: Privacy Policy</span>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <main className="max-w-3xl mx-auto px-6 py-20 space-y-12">
        
        {/* Header Block */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/40 border border-violet-900/40 text-violet-300 text-[8px] font-mono tracking-widest uppercase">
            <Shield className="w-3 h-3 text-violet-400" /> SECURE DATA STANDARDS
          </div>
          <h1 className="text-3xl md:text-5xl font-mono font-extrabold tracking-tight text-white uppercase">
            Privacy Policy
          </h1>
          <p className="text-xs font-mono text-zinc-500">
            Last Updated: May 2026 | Compliant with GDPR &amp; Indian DPDP Act 2023
          </p>
        </section>

        {/* Policy Body */}
        <div className="space-y-8 font-mono text-[10px] leading-relaxed text-zinc-400">
          
          <div className="editorial-card p-8 space-y-4 text-xs font-sans">
            <h2 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <Lock className="w-4 h-4 text-violet-400" /> 1. Data Collection &amp; Ingestion
            </h2>
            <p className="leading-relaxed">
              Catifaal ("we", "us", or "our") operates the Mozaara commercial real estate intelligence platform. We collect specific data points to deliver dynamic GIS tracking, real-time REIT indices, and pro-forma comparable deal analytics:
            </p>
            <ul className="space-y-2.5 pl-4 pt-2 list-disc list-inside">
              <li><strong>Authentication Credentials</strong>: Managed securely via Clerk. We capture emails, names, and contact details during session initialization.</li>
              <li><strong>Interactive GIS Location Pin-Drops</strong>: When a user drop pins on coordinates or runs radius-proximity calculations, coordinates are queried strictly client-side to render indicators.</li>
              <li><strong>Subscription Details</strong>: Waitlist sign-up records and subsequent billing logs are preserved for subscription entitlement tracking.</li>
            </ul>
          </div>

          <div className="editorial-card p-8 space-y-4 text-xs font-sans">
            <h2 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <FileText className="w-4 h-4 text-violet-400" /> 2. Cookie Entitlements &amp; Cookies
            </h2>
            <p className="leading-relaxed">
              We leverage browser local storage and secure HTTP-only cookies to enforce route-protection middleware and isolate multi-tenant parameters. This prevents credential interception and token loops. Cookies are cleared automatically on logout.
            </p>
          </div>

          <div className="editorial-card p-8 space-y-4 text-xs font-sans">
            <h2 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3">
              <CheckCircle className="w-4 h-4 text-violet-400" /> 3. Data Rights &amp; Retention
            </h2>
            <p className="leading-relaxed">
              In accordance with the Indian Digital Personal Data Protection (DPDP) Act 2023, you hold absolute rights to erase your telemetry profiles, watched properties watchlists, and newsletter lead credentials. To request full database erasure, contact our compliance officer at <span className="text-violet-400">compliance@catifaal.com</span>.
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
