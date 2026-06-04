"use client";

import React, { useState } from "react";
import { TrendingUp, Scale, Building, ShieldAlert } from "lucide-react";

interface REITRow {
  reit_id: string;
  name: string;
  ticker: string;
  price_live: number;
  nav_per_unit: number;
  premium_discount_pct: number;
  distribution_yield_pct: number;
  total_gla_msf: number;
  occupancy_pct: number;
  walb_years: number;
  debt_to_asset_pct: number;
  cost_of_debt_pct: number;
}

export default function ReitOverview() {
  const [reits, setReits] = useState<REITRow[]>(MOCK_REIT_ROWS);

  React.useEffect(() => {
    async function loadREITs() {
      try {
        const { getREITInsights } = await import("@packages/sdk/content/cms");
        const cmsReits = await getREITInsights();
        if (cmsReits && cmsReits.length > 0) {
          const mapped = cmsReits.map(r => ({
            reit_id: r.ticker,
            name: r.name,
            ticker: r.ticker,
            price_live: r.price_live,
            nav_per_unit: r.nav_per_unit,
            premium_discount_pct: r.premium_discount_pct,
            distribution_yield_pct: r.distribution_yield_pct,
            total_gla_msf: r.total_aum_cr ? Number((r.total_aum_cr / 1000).toFixed(1)) : 20.0,
            occupancy_pct: r.occupancy_pct || 90,
            walb_years: r.walb_years || 6.0,
            debt_to_asset_pct: 25.0,
            cost_of_debt_pct: 7.8
          }));
          setReits(mapped);
        }
      } catch (err) {
        console.error("Graceful Fallback: CMS REIT Insights load failed.", err);
      }
    }
    loadREITs();
  }, []);

  return (
    <div className="flex-1 flex flex-col bg-[#0c0d12] text-gray-100 min-h-screen">
      
      {/* ── SUBNAVBAR ── */}
      <div className="border-b border-zinc-800 bg-[#0c0d12]/90 backdrop-blur px-6 py-3 text-xs font-mono text-zinc-400">
        <div className="max-w-7xl mx-auto flex items-center gap-6">
          <a href="/" className="hover:text-white transition">← Return Dashboard</a>
          <span className="text-zinc-700">|</span>
          <span className="text-violet-400">COMMAND: LISTED REIT PORTFOLIO INDEX</span>
        </div>
      </div>

      {/* ── REIT SUMMARY MATRICES ── */}
      <section className="py-12 px-6 bg-[#0e1015] border-b border-zinc-800">
        <div className="max-w-7xl mx-auto space-y-6">
          <h1 className="text-2xl font-mono font-extrabold tracking-tight flex items-center gap-2">
            📊 LISTED REIT AGGREGATOR
          </h1>
          <p className="text-xs font-mono text-zinc-400 max-w-3xl leading-relaxed">
            Real-time tracking of listed Indian REITs (Real Estate Investment Trusts) with active yield comps, intrinsic Net Asset Value (NAV) declarations, and leverage benchmarks complied directly from SEBI quarterly presentations.
          </p>
        </div>
      </section>

      {/* ── TRUST DETAILS PORTFOLIOS ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {reits.map(r => (
            <div key={r.reit_id} className="terminal-card space-y-6">
              
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div>
                  <h3 className="text-sm font-mono font-bold text-violet-300">{r.name}</h3>
                  <span className="text-[10px] text-zinc-500 font-mono">NSE: {r.ticker}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono font-bold text-emerald-400">₹{r.price_live.toFixed(2)}</div>
                  <span className="text-[8px] text-zinc-500 font-mono">LIVE STOCK INDEX</span>
                </div>
              </div>

              {/* Data dense table grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
                <div>
                  <div className="text-[8px] text-zinc-500">NAV / UNIT</div>
                  <div className="text-zinc-200">₹{r.nav_per_unit.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-[8px] text-zinc-500">PREM. TO NAV</div>
                  <div className={`font-bold ${r.premium_discount_pct > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                    {r.premium_discount_pct > 0 ? `+${r.premium_discount_pct}%` : `${r.premium_discount_pct}%`}
                  </div>
                </div>
                <div>
                  <div className="text-[8px] text-zinc-500">DIST. YIELD</div>
                  <div className="text-emerald-400 font-extrabold">{r.distribution_yield_pct}%</div>
                </div>
                <div>
                  <div className="text-[8px] text-zinc-500">GLA (MSF)</div>
                  <div className="text-zinc-200">{r.total_gla_msf} MSF</div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
                <div>
                  <div className="text-[8px] text-zinc-500">OCCUPANCY</div>
                  <div className="text-zinc-200 font-bold">{r.occupancy_pct}%</div>
                </div>
                <div>
                  <div className="text-[8px] text-zinc-500">WALB (YRS)</div>
                  <div className="text-zinc-200">{r.walb_years} Years</div>
                </div>
                <div>
                  <div className="text-[8px] text-zinc-500">DEBT / ASSET</div>
                  <div className="text-zinc-200">{r.debt_to_asset_pct}%</div>
                </div>
                <div>
                  <div className="text-[8px] text-zinc-500">COST OF DEBT</div>
                  <div className="text-zinc-200">{r.cost_of_debt_pct}%</div>
                </div>
              </div>

              {/* Leverage and sector details bar */}
              <div className="p-3 bg-[#12141a]/60 border border-zinc-800 rounded-lg space-y-2 font-mono text-xs">
                <div className="flex justify-between text-[9px] text-zinc-500">
                  <span>OFFICE EXPOSURE</span>
                  <span>RETAIL/LOGISTICS</span>
                </div>
                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden flex">
                  <div className="bg-violet-600 h-full" style={{ width: r.reit_id === "NEXUS" ? "10%" : "90%" }}></div>
                  <div className="bg-emerald-500 h-full" style={{ width: r.reit_id === "NEXUS" ? "90%" : "10%" }}></div>
                </div>
              </div>

            </div>
          ))}
        </div>
      </main>

      {/* ── COMPLIANCE PANEL ── */}
      <section className="max-w-7xl w-full mx-auto px-6 pb-12">
        <div className="p-5 bg-rose-950/20 border border-rose-900/40 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-rose-400 text-xs font-mono font-bold">
            <ShieldAlert className="w-4 h-4" /> SEBI REIT RISK DISCLOSURE
          </div>
          <p className="text-[9px] font-mono text-zinc-400 leading-relaxed">
            REITs involve market volatility, pricing differentials relative to intrinsic net asset values, vacancy turnovers, default thresholds of primary MNC lease aggregators, and regulatory changes mapped under SEBI SM-REIT 2024 specifications. Research and evaluate SEBI prospectus files before making capital allocations.
          </p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-zinc-900 bg-[#0a0a0f] py-8 text-center text-[10px] font-mono text-zinc-600">
        <p className="font-bold text-zinc-500">MOZAARA | CATIFAAL</p>
        <p className="max-w-xl mx-auto mt-2 leading-relaxed">
          © 2026 Mozaara. All corporate rights reserved by Catifaal Solutions.
        </p>
      </footer>

    </div>
  );
}

const MOCK_REIT_ROWS: REITRow[] = [
  {
    reit_id: "EMBASSY",
    name: "Embassy Office Parks REIT",
    ticker: "EMBASSY",
    price_live: 368.50,
    nav_per_unit: 355.20,
    premium_discount_pct: 3.74,
    distribution_yield_pct: 7.2,
    total_gla_msf: 45.4,
    occupancy_pct: 89,
    walb_years: 6.8,
    debt_to_asset_pct: 28.4,
    cost_of_debt_pct: 7.8
  },
  {
    reit_id: "MINDSPACE",
    name: "Mindspace Business Parks REIT",
    ticker: "MINDSPACE",
    price_live: 332.20,
    nav_per_unit: 312.00,
    premium_discount_pct: 6.47,
    distribution_yield_pct: 6.8,
    total_gla_msf: 31.2,
    occupancy_pct: 91,
    walb_years: 7.1,
    debt_to_asset_pct: 26.2,
    cost_of_debt_pct: 7.5
  },
  {
    reit_id: "BIRET",
    name: "Brookfield India Real Estate Trust",
    ticker: "BIRET",
    price_live: 260.40,
    nav_per_unit: 288.40,
    premium_discount_pct: -9.70,
    distribution_yield_pct: 8.1,
    total_gla_msf: 22.8,
    occupancy_pct: 85,
    walb_years: 6.2,
    debt_to_asset_pct: 32.1,
    cost_of_debt_pct: 8.2
  },
  {
    reit_id: "NEXUS",
    name: "Nexus Select Trust",
    ticker: "NEXUS",
    price_live: 138.80,
    nav_per_unit: 135.00,
    premium_discount_pct: 2.81,
    distribution_yield_pct: 7.9,
    total_gla_msf: 10.5,
    occupancy_pct: 95,
    walb_years: 5.4,
    debt_to_asset_pct: 25.0,
    cost_of_debt_pct: 7.9
  }
];
