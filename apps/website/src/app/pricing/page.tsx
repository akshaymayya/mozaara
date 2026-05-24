"use client";

import React, { useState } from "react";
import { Check, ShieldAlert, Sparkles } from "lucide-react";

interface PlanItem {
  name: string;
  price: string;
  period: string;
  tagline: string;
  features: string[];
  buttonText: string;
  popular?: boolean;
}

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");

  const plans: PlanItem[] = [
    {
      name: "Free",
      price: "₹0",
      period: "forever",
      tagline: "Basic macro-trends tracking and generic REIT quotes.",
      features: [
        "3 Property Searches / Month",
        "Basic REIT stock ticker",
        "Free Tuesday macro briefings",
        "Basic yield calculators"
      ],
      buttonText: "START FREE"
    },
    {
      name: "Investor Basic",
      price: billingCycle === "monthly" ? "₹299" : "₹2,990",
      period: billingCycle === "monthly" ? "month" : "year",
      tagline: "Comprehensive listed REIT portfolios and custom WATCH notifications.",
      features: [
        "Unlimited Property Searches",
        "Detailed listed REIT portfolio details",
        "Access to RERA/Kaveri title documents",
        "Up to 5 watchlist monitored assets",
        "Weekly Premium briefings access"
      ],
      buttonText: "UPGRADE BASIC"
    },
    {
      name: "Investor Pro",
      price: billingCycle === "monthly" ? "₹999" : "₹9,990",
      period: billingCycle === "monthly" ? "month" : "year",
      tagline: "DCF pro-forma deal underwriting models and tax calculators.",
      popular: true,
      features: [
        "Everything in Basic tier",
        "Server-side Deal Underwriting tool",
        "8-dimensional weighted Risk engine",
        "Tax Optimization Structure planner",
        "PDF detailed comparable reports export",
        "Unlimited monitored watchlists"
      ],
      buttonText: "UPGRADE PRO"
    },
    {
      name: "Broker",
      price: billingCycle === "monthly" ? "₹2,999" : "₹29,990",
      period: billingCycle === "monthly" ? "month" : "year",
      tagline: "Comparable transactional databases and client-ready PDFs.",
      features: [
        "Everything in Pro tier",
        "Historic land transactions database",
        "Branded client-ready comparable PDFs",
        "Bulk CSV export capabilities",
        "Priority GIS flood & Gati Shakti overlays"
      ],
      buttonText: "START BROKER SUITE"
    }
  ];

  const handleCheckout = (planName: string) => {
    alert(`Initializing secure Razorpay payment gateway for: ${planName}...`);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0c0d12] text-gray-100 min-h-screen">
      
      {/* ── SUBNAVBAR ── */}
      <div className="border-b border-zinc-800 bg-[#0c0d12]/90 backdrop-blur px-6 py-3 text-xs font-mono text-zinc-400">
        <div className="max-w-7xl mx-auto flex items-center gap-6">
          <a href="/" className="hover:text-white transition">← Return Dashboard</a>
          <span className="text-zinc-700">|</span>
          <span className="text-violet-400">COMMAND: SUBSCRIPTION PLANS DIRECTORY</span>
        </div>
      </div>

      {/* ── PRICING PANEL ── */}
      <section className="py-16 px-6 bg-[#0e1015] border-b border-zinc-800 text-center space-y-6">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/50 border border-violet-800/40 text-violet-300 text-[10px] font-mono tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" /> SECURE STRIPE & RAZORPAY BILLING
          </div>
          <h1 className="text-2xl md:text-4xl font-mono font-extrabold tracking-tight">
            Flexible Subscription Models
          </h1>
          <p className="text-xs font-mono text-zinc-400 max-w-lg mx-auto">
            Choose the subscription tier matching your commercial real estate workflow. Save 15% with annual commitments.
          </p>

          {/* Toggle buttons */}
          <div className="inline-flex bg-[#12141a] p-1 border border-zinc-800 rounded-xl font-mono text-[10px]">
            <button 
              onClick={() => setBillingCycle("monthly")}
              className={`px-4 py-1.5 rounded-lg font-bold transition ${billingCycle === "monthly" ? "bg-violet-600 text-white" : "text-zinc-500"}`}
            >
              MONTHLY BILLING
            </button>
            <button 
              onClick={() => setBillingCycle("annual")}
              className={`px-4 py-1.5 rounded-lg font-bold transition ${billingCycle === "annual" ? "bg-violet-600 text-white" : "text-zinc-500"}`}
            >
              ANNUAL BILLING (15% OFF)
            </button>
          </div>
        </div>
      </section>

      {/* ── PLANS GRID ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {plans.map((p, idx) => (
          <div 
            key={idx} 
            className={`terminal-card flex flex-col justify-between space-y-8 relative ${p.popular ? "border-violet-500 shadow-lg shadow-violet-500/10 bg-[#161822]/40" : ""}`}
          >
            {p.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-violet-600 border border-violet-400 text-white font-mono text-[8px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider">
                MOST POPULAR
              </span>
            )}

            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="text-sm font-mono font-bold text-violet-300">{p.name}</h3>
                <p className="text-[10px] font-mono text-zinc-500 leading-relaxed min-h-[40px]">{p.tagline}</p>
              </div>

              {/* Price panel */}
              <div className="font-mono">
                <span className="text-2xl font-extrabold text-white">{p.price}</span>
                <span className="text-zinc-500 text-[10px]"> / {p.period}</span>
              </div>

              {/* Features list */}
              <ul className="space-y-3.5 font-mono text-[10px] text-zinc-300">
                {p.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button 
              onClick={() => handleCheckout(p.name)}
              className={`w-full font-mono text-[10px] font-bold py-3 rounded-xl transition ${p.popular ? "bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-500/20" : "bg-[#12141a] hover:bg-[#181a24] border border-zinc-800 text-zinc-300"}`}
            >
              {p.buttonText}
            </button>

          </div>
        ))}
      </main>

      {/* ── FOOTER ── */}
      <footer className="border-t border-zinc-900 bg-[#0a0a0f] py-8 text-center text-[10px] font-mono text-zinc-600">
        <p className="font-bold text-zinc-500">RE Intelligence Platform — v3.0 Monorepo Stack</p>
        <p className="max-w-xl mx-auto mt-2 leading-relaxed">
          Source open-gov platforms: Open Government Data Portal (data.gov.in) & MeitY API Setu. All rights reserved.
        </p>
      </footer>

    </div>
  );
}
