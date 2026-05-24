"use client";

import React, { useState } from "react";
import { Wallet, Bell, Calendar, Eye, PieChart, TrendingUp, Sparkles, Building } from "lucide-react";

interface PortfolioAsset {
  id: string;
  name: string;
  type: string;
  units_or_shares: number;
  avg_purchase_price: number;
  current_price: number;
  yield_pct: number;
}

export default function UserDashboard() {
  const [holdings] = useState<PortfolioAsset[]>(MOCK_HOLDINGS);
  const [activeSegment, setActiveSegment] = useState<"holdings" | "alerts" | "schedule">("holdings");

  const calculateTotalValue = () => {
    return holdings.reduce((sum, h) => sum + (h.units_or_shares * h.current_price), 0);
  };

  const calculateWeightedYield = () => {
    const totalVal = calculateTotalValue();
    if (totalVal === 0) return 0.0;
    const weightedSum = holdings.reduce((sum, h) => sum + (h.units_or_shares * h.current_price * h.yield_pct), 0);
    return weightedSum / totalVal;
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0c0d12] text-gray-100 min-h-screen">
      
      {/* ── SUBNAVBAR ── */}
      <div className="border-b border-zinc-800 bg-[#0c0d12]/90 backdrop-blur px-6 py-3 text-xs font-mono text-zinc-400">
        <div className="max-w-7xl mx-auto flex items-center gap-6">
          <a href="/" className="hover:text-white transition">← Return Dashboard</a>
          <span className="text-zinc-700">|</span>
          <span className="text-violet-400">COMMAND: USER PROFILE HOLDINGS DOSSIER</span>
        </div>
      </div>

      {/* ── METRIC CARDS OVERVIEW ── */}
      <section className="py-12 px-6 bg-[#0e1015] border-b border-zinc-800">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <h1 className="text-2xl font-mono font-extrabold tracking-tight flex items-center gap-2">
              💼 PORTFOLIO TRACKER
            </h1>
            <span className="bg-violet-950/40 border border-violet-800/40 text-violet-300 font-mono text-[9px] px-3 py-1 rounded-full uppercase tracking-wider">
              SUBSCRIBER PLAN: PRO ACTIVE
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Metric Card 1 */}
            <div className="p-5 bg-[#12141a]/60 border border-zinc-800 rounded-xl space-y-3 font-mono">
              <div className="text-[10px] text-zinc-500 flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-violet-400" /> TOTAL REAL ESTATE NET WORTH
              </div>
              <div className="text-2xl font-extrabold text-white">
                ₹{(calculateTotalValue() / 10000000).toFixed(2)} Cr
              </div>
              <span className="text-[9px] text-zinc-500">Asset weighting split: 40% REITs | 60% Direct</span>
            </div>

            {/* Metric Card 2 */}
            <div className="p-5 bg-[#12141a]/60 border border-zinc-800 rounded-xl space-y-3 font-mono">
              <div className="text-[10px] text-zinc-500 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-400" /> PORTFOLIO YIELD (WEIGHTED)
              </div>
              <div className="text-2xl font-extrabold text-emerald-400">
                {calculateWeightedYield().toFixed(2)}%
              </div>
              <span className="text-[9px] text-zinc-500">Trailing TTM weighted aggregate distributions</span>
            </div>

            {/* Metric Card 3 */}
            <div className="p-5 bg-[#12141a]/60 border border-zinc-800 rounded-xl space-y-3 font-mono">
              <div className="text-[10px] text-zinc-500 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-violet-400" /> ESTIMATED MONTHLY DISTRIBUTION
              </div>
              <div className="text-2xl font-extrabold text-white">
                ₹{((calculateTotalValue() * (calculateWeightedYield() / 100)) / 12).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
              <span className="text-[9px] text-zinc-500">Next payment scheduled: June 15, 2026</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── PORTFOLIO DETAILED TABLES ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side Table Segments */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="inline-flex bg-[#12141a] p-1 border border-zinc-800 rounded-xl font-mono text-[9px]">
            <button 
              onClick={() => setActiveSegment("holdings")}
              className={`px-4 py-1.5 rounded-lg font-bold transition ${activeSegment === "holdings" ? "bg-violet-600 text-white" : "text-zinc-500"}`}
            >
              [ Current Holdings ]
            </button>
            <button 
              onClick={() => setActiveSegment("alerts")}
              className={`px-4 py-1.5 rounded-lg font-bold transition ${activeSegment === "alerts" ? "bg-violet-600 text-white" : "text-zinc-500"}`}
            >
              [ Custom watchlist Alerts ]
            </button>
          </div>

          {activeSegment === "holdings" ? (
            <div className="terminal-card space-y-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500">
                      <th className="py-2.5">ASSET NAME</th>
                      <th className="py-2.5">WEIGHT</th>
                      <th className="py-2.5">AVG PRICE</th>
                      <th className="py-2.5">LIVE PRICE</th>
                      <th className="py-2.5">YIELD</th>
                      <th className="py-2.5">CURRENT VALUE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map(h => {
                      const value = h.units_or_shares * h.current_price;
                      const weight = (value / calculateTotalValue()) * 100;
                      return (
                        <tr key={h.id} className="border-b border-zinc-900 hover:bg-[#161822]/40 transition">
                          <td className="py-3 font-extrabold text-violet-300">{h.name}</td>
                          <td className="py-3 font-bold text-zinc-400">{weight.toFixed(1)}%</td>
                          <td className="py-3">₹{h.avg_purchase_price.toFixed(2)}</td>
                          <td className="py-3 text-emerald-400">₹{h.current_price.toFixed(2)}</td>
                          <td className="py-3 font-bold text-emerald-400">{h.yield_pct}%</td>
                          <td className="py-3 font-extrabold text-white">₹{(value / 10000000).toFixed(2)} Cr</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="terminal-card space-y-6">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-violet-400" /> Active Watchlist alerts
              </div>
              <div className="space-y-4 font-mono text-xs">
                <div className="p-4 bg-[#12141a]/60 border border-zinc-800 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">NH-66 bypass highway corridor upgrades</div>
                    <div className="text-[10px] text-zinc-500">Alert radius: 5km | Mangalore property watchlist</div>
                  </div>
                  <span className="bg-emerald-950 border border-emerald-800 text-emerald-400 text-[8px] font-bold px-2.5 py-1 rounded">
                    COMPATIBLE DEV CLEARANCE
                  </span>
                </div>
                <div className="p-4 bg-[#12141a]/60 border border-zinc-800 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">Embassy Office Parks REIT distribution declaration</div>
                    <div className="text-[10px] text-zinc-500">Earnings update | Q1-26 NAV declaration</div>
                  </div>
                  <span className="bg-violet-950 border border-violet-800 text-violet-400 text-[8px] font-bold px-2.5 py-1 rounded">
                    ₹6.90 DPU DECLARED
                  </span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Right Side Allocation Graph mockups */}
        <div className="lg:col-span-4 space-y-6">
          <div className="terminal-card space-y-4">
            <h3 className="text-sm font-mono font-bold text-violet-300 flex items-center gap-1.5">
              <PieChart className="w-4 h-4" /> ASSET SPLIT MATRIX
            </h3>
            
            <div className="p-4 bg-[#12141a]/60 border border-zinc-800 rounded-lg space-y-4 font-mono text-xs">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-violet-600 rounded"></span> listed REIT Trusts</span>
                <span className="font-bold text-white">40%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-emerald-500 rounded"></span> Direct Office units</span>
                <span className="font-bold text-white">60%</span>
              </div>
            </div>
          </div>
        </div>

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

const MOCK_HOLDINGS: PortfolioAsset[] = [
  {
    id: "h1",
    name: "Embassy Office Parks REIT Units",
    type: "REIT",
    units_or_shares: 40000,
    avg_purchase_price: 350.00,
    current_price: 368.50,
    yield_pct: 7.2
  },
  {
    id: "h2",
    name: "Mindspace Business Parks Units",
    type: "REIT",
    units_or_shares: 30000,
    avg_purchase_price: 320.00,
    current_price: 332.20,
    yield_pct: 6.8
  },
  {
    id: "h3",
    name: "Baikampady Industrial Estate Unit 14",
    type: "Direct Property",
    units_or_shares: 10000,
    avg_purchase_price: 3500.00,
    current_price: 3800.00,
    yield_pct: 5.2
  }
];
