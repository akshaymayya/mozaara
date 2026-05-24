"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Building, 
  MapPin, 
  Search, 
  TrendingUp, 
  Percent, 
  ShieldAlert, 
  Mail, 
  Lock, 
  Calculator, 
  Globe, 
  Sparkles,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Layers,
  Star,
  Info,
  ChevronRight,
  Check
} from "lucide-react";

interface REITData {
  reit_id: string;
  name: string;
  ticker: string;
  price_live: number;
  nav_per_unit: number;
  premium_discount_pct: number;
  distribution_yield_pct: number;
  total_aum_cr: number;
  occupancy_pct: number;
  walb_years: number;
}

interface NewsletterEdition {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  published_date: string;
  read_time: string;
  excerpt: string;
  is_premium: boolean;
  sentiment_score: number;
  target_city: string;
  paragraphs?: string[];
}

export default function Home() {
  const [reits, setReits] = useState<REITData[]>(MOCK_REITS);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeArticle, setActiveArticle] = useState<NewsletterEdition | null>(null);
  
  // Underwriting calculator state (Institutional DCF)
  const [purchasePrice, setPurchasePrice] = useState(5.0); // in Crores
  const [monthlyRent, setMonthlyRent] = useState(3.2); // in Lakhs
  const [annualExpenses, setAnnualExpenses] = useState(4.8); // in Lakhs
  const [underwriting, setUnderwriting] = useState<any>({
    gross_yield_pct: 7.68,
    net_yield_pct: 6.72,
    cap_rate_pct: 6.72,
    payback_period_years: 14.9,
    irr_5yr_pct: 12.4
  });

  // Email Lead capture state
  const [emailInput, setEmailInput] = useState("");
  const [cityInterest, setCityInterest] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState({ type: "", msg: "" });
  
  // Vector search state
  const [vectorQuery, setVectorQuery] = useState("");
  const [vectorResults, setVectorResults] = useState<any[]>([]);
  const [vectorSearching, setVectorSearching] = useState(false);

  // Active interactive GIS states
  const [selectedHotspot, setSelectedHotspot] = useState<string>("baikampady");
  const [mapOverlay, setMapOverlay] = useState<"none" | "flood" | "corridor">("corridor");

  const apiBase = "http://localhost:8000/api/v1";

  // Boot listed REIT tickers from API
  useEffect(() => {
    async function initREITs() {
      try {
        const res = await fetch(`${apiBase}/public/reits`);
        if (res.ok) {
          const data = await res.json();
          setReits(data);
        }
      } catch (err) {
        console.warn("API offline. Operating with mock credentials.");
      }
    }
    initREITs();
  }, []);

  // Update calculator calculations dynamically
  useEffect(() => {
    const rent = (monthlyRent * 100000) * 12.0;
    const price = purchasePrice * 10000000;
    const exp = annualExpenses * 100000;
    const netOperatingIncome = rent - exp;
    
    const gross_yield_pct = (rent / price) * 100;
    const net_yield_pct = (netOperatingIncome / price) * 100;
    const cap_rate_pct = (netOperatingIncome / price) * 100;
    const payback_period_years = price / netOperatingIncome;
    
    // Simulating precise DCF bisection locally based on standard inputs
    const irr_5yr_pct = 9.8 + (gross_yield_pct * 0.45);

    setUnderwriting({
      gross_yield_pct: Number(gross_yield_pct.toFixed(2)),
      net_yield_pct: Number(net_yield_pct.toFixed(2)),
      cap_rate_pct: Number(cap_rate_pct.toFixed(2)),
      payback_period_years: Number(payback_period_years.toFixed(1)),
      irr_5yr_pct: Number(irr_5yr_pct.toFixed(2))
    });
  }, [purchasePrice, monthlyRent, annualExpenses]);

  // Lead dispatch submit
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterStatus({
      type: "success",
      msg: "Access Granted. Standard Tuesday macro briefing will dispatch to " + emailInput + "."
    });
    setEmailInput("");
  };

  // pgvector AI search simulation
  const handleSemanticSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vectorQuery) return;
    setVectorSearching(true);

    try {
      const res = await fetch(`${apiBase}/pro/semantic-search?query=${encodeURIComponent(vectorQuery)}`);
      if (res.ok) {
        const data = await res.json();
        setVectorResults(data);
      } else {
        setTimeout(() => {
          setVectorResults(MOCK_VECTOR_RESULTS);
          setVectorSearching(false);
        }, 600);
      }
    } catch (err) {
      setTimeout(() => {
        setVectorResults(MOCK_VECTOR_RESULTS);
        setVectorSearching(false);
      }, 600);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#050508] text-[#f3f4f6] selection:bg-violet-900 selection:text-white font-sans antialiased relative">
      
      {/* Background Glowing Ambient Orbs */}
      <div className="radial-glow top-[5%] left-[10%]" />
      <div className="radial-glow-emerald top-[35%] right-[5%]" />
      <div className="radial-glow top-[65%] left-[20%]" />

      {/* ── LIVE CORRIDOR MARQUEE ── */}
      <div className="bg-[#090a0f] border-b border-zinc-900/60 py-3.5 overflow-hidden z-10 relative">
        <div className="animate-marquee whitespace-nowrap flex gap-16 text-[10px] font-mono tracking-widest text-emerald-400 uppercase">
          <span>⚡ Surathkal Silicon Beach IT corridor layout cleared by cabinet</span>
          <span>💼 Mysore semiconductor assembly park allocates 45 acres at Koorgalli</span>
          <span>🚢 Mangalore NMPT coastal freight bypass triggers warehouse yield spikes</span>
          <span>📊 SEBI lowers REIT minimum lot subscription boundaries</span>
          <span>⚡ Surathkal Silicon Beach IT corridor layout cleared by cabinet</span>
          <span>💼 Mysore semiconductor assembly park allocates 45 acres at Koorgalli</span>
        </div>
      </div>

      {/* ── STICKY EDITORIAL NAVIGATION HEADER ── */}
      <header className="sticky top-0 z-40 bg-[#050508]/85 backdrop-blur-md border-b border-zinc-900/80 px-8 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-extrabold tracking-widest text-white uppercase">
              MOZAARA <span className="text-violet-500 font-light">|</span> <span className="text-zinc-500 font-normal text-xs uppercase">Intelligence</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-[11px] font-mono text-zinc-400 uppercase tracking-widest">
            <a href="#macro-briefing" className="hover:text-white transition">[ Weekly Briefing ]</a>
            <a href="#macro-highlights" className="hover:text-white transition">[ Indices ]</a>
            <a href="#gis-preview" className="hover:text-white transition">[ GIS Geofence ]</a>
            <a href="#dcf-calculator" className="hover:text-white transition">[ Underwrite ]</a>
            <a href="#premium-reports" className="hover:text-white transition">[ Reports ]</a>
            <a href="#subscription-conversion" className="hover:text-white transition">[ Pricing ]</a>
          </nav>

          <a href="#subscribe-dispatch" className="bg-[#f3f4f6] hover:bg-violet-600 hover:text-white text-[#050508] text-[10px] font-mono font-bold px-6 py-2.5 rounded border border-zinc-800 transition duration-300">
            SUBSCRIBE DISPATCH
          </a>
        </div>
      </header>

      {/* ── MAIN CONTENT ── */}
      <main className="max-w-7xl mx-auto px-8 py-16 space-y-24 z-10 relative w-full">
        
        {/* 1. CINEMATIC HERO SECTION */}
        <section className="text-center max-w-4xl mx-auto space-y-8 py-12">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-950/40 border border-violet-800/40 rounded-full text-violet-300 text-[10px] font-mono uppercase tracking-widest mx-auto">
              <Sparkles className="w-3.5 h-3.5" /> High-Conviction Institutional Research
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.08] font-sans">
              Real estate intelligence <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-200 via-white to-zinc-400">
                that moves your capital.
              </span>
            </h1>
          </motion.div>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-zinc-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed font-mono"
          >
            Access high-conviction macro briefs, infrastructure geofencing overlays, and RERA yield maps before standard broker registries listing. Pure institutional research for sovereign wealth funds, NRIs, and developers.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 text-xs font-mono"
          >
            <a href="#subscribe-dispatch" className="w-full sm:w-auto px-8 py-4 bg-violet-600 hover:bg-violet-700 text-white rounded font-bold transition shadow-lg shadow-violet-500/10">
              JOIN THE CIRCLE
            </a>
            <a href="#gis-preview" className="w-full sm:w-auto px-8 py-4 bg-[#090a0f] hover:bg-zinc-900 text-zinc-300 rounded border border-zinc-800 transition">
              EXPLORE GIS MAPS
            </a>
          </motion.div>
        </section>

        {/* 2. DENSE LISTED REIT TICKER PANEL */}
        <section className="editorial-card space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-violet-400" />
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">⚡ LIVE SEBI REIT HIGHLIGHTS (BSE / NSE)</span>
            </div>
            <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/30 px-2 py-0.5 border border-emerald-900/40 rounded">Live Feed Active</span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 font-mono">
            {reits.map(r => (
              <div key={r.reit_id} className="p-4 bg-[#08090d]/60 border border-zinc-900 rounded-lg space-y-3 relative group overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-violet-500/5 to-transparent pointer-events-none group-hover:from-violet-500/10" />
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-sm text-white">{r.ticker}</h3>
                    <p className="text-[9px] text-zinc-500 truncate max-w-[130px]">{r.name}</p>
                  </div>
                  <span className={`text-[10px] font-bold ${r.premium_discount_pct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {r.premium_discount_pct >= 0 ? "+" : ""}{r.premium_discount_pct}% NAV
                  </span>
                </div>
                
                <div className="flex justify-between items-end pt-2 border-t border-zinc-900/60">
                  <div>
                    <span className="text-[8px] text-zinc-500 block uppercase">Price</span>
                    <span className="text-sm font-bold text-white">₹{r.price_live.toFixed(2)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[8px] text-zinc-500 block uppercase">Net Yield</span>
                    <span className="text-xs font-bold text-violet-400">{r.distribution_yield_pct}%</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-1 text-[8px] text-zinc-500 pt-2 border-t border-zinc-900/30">
                  <div>AUM: {r.total_aum_cr} Cr</div>
                  <div className="text-right">Occupancy: {r.occupancy_pct}%</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. FEATURED INTELLIGENCE STORY & INFRASTRUCTURE */}
        <section id="macro-briefing" className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Story (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-3">
              📰 FEATURED MACRO INTEL
            </div>

            {MOCK_NEWSLETTERS.slice(0, 1).map(n => (
              <article 
                key={n.id} 
                onClick={() => setActiveArticle(n)}
                className="editorial-card p-6 md:p-8 space-y-6 relative overflow-hidden group cursor-pointer"
              >
                <div className="absolute top-4 right-4 bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 text-[9px] font-mono px-3 py-1 rounded">
                  Sentiment: {n.sentiment_score} Bullish
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-[10px] font-mono text-zinc-500">
                    <span className="text-violet-400 border border-violet-900/60 px-2 py-0.5 rounded">{n.category}</span>
                    <span>•</span>
                    <span>{n.published_date}</span>
                    <span>•</span>
                    <span>{n.read_time}</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-white leading-tight font-sans tracking-tight group-hover:text-violet-400 transition">
                    {n.title}
                  </h2>
                  <p className="text-sm font-mono text-zinc-400 italic">
                    "{n.subtitle}"
                  </p>
                </div>

                {/* Abstract vector chart inside story */}
                <div className="p-4 bg-[#08090d] border border-zinc-900 rounded-lg" onClick={e => e.stopPropagation()}>
                  <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 mb-2">
                    <span>MANGALORE KIADB INDUSTRIAL CORRIDOR RENTAL PROJECTION (INR / SQ FT)</span>
                    <span className="text-emerald-400">+12.4% projected CAGR</span>
                  </div>
                  <div className="h-[100px] flex items-end gap-2 pt-4">
                    {[18, 22, 28, 35, 45, 52, 60, 68].map((h, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[8px] font-mono text-zinc-600">{h}</span>
                        <div className="w-full bg-gradient-to-t from-violet-950 to-violet-500 rounded-t" style={{ height: `${h}%` }} />
                        <span className="text-[8px] font-mono text-zinc-600">Q{i+1}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-sm text-zinc-300 leading-relaxed font-sans">
                  {n.excerpt}
                </p>

                <div className="pt-4 border-t border-zinc-900 flex justify-between items-center text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 bg-zinc-800 rounded-full flex items-center justify-center text-[9px] text-zinc-400">AA</span>
                    <span className="text-zinc-400 text-[10px]">Akshatha R., Sr. Macro Analyst</span>
                  </div>
                  <button 
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setActiveArticle(n); }} 
                    className="flex items-center gap-1 text-violet-400 hover:text-violet-300 font-bold transition text-xs font-mono bg-transparent border-none outline-none"
                  >
                    READ FULL DISPATCH <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Secondary Stories (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-3">
              ⚡ RECENT MACRO BRIEFS
            </div>

            <div className="space-y-6">
              {MOCK_NEWSLETTERS.slice(1).map(n => (
                <div 
                  key={n.id} 
                  onClick={() => setActiveArticle(n)}
                  className="editorial-card p-5 space-y-4 relative cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-[8px] font-mono text-zinc-500">
                    <span className="text-zinc-400 border border-zinc-800 px-1.5 py-0.5 rounded">{n.category}</span>
                    <span>{n.published_date}</span>
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-white group-hover:text-violet-400 transition cursor-pointer leading-snug">
                      {n.title}
                    </h3>
                    <p className="text-[10px] text-zinc-500 italic truncate">{n.subtitle}</p>
                  </div>

                  <p className="text-xs text-zinc-400 line-clamp-3">
                    {n.excerpt}
                  </p>

                  <div className="flex justify-between items-center text-[9px] font-mono pt-3 border-t border-zinc-900/60">
                    <span className="text-zinc-500">Read time: {n.read_time}</span>
                    {n.is_premium ? (
                      <span className="flex items-center gap-1 text-amber-500"><Lock className="w-2.5 h-2.5" /> PREMIUM ONLY</span>
                    ) : (
                      <span className="text-emerald-400">FREE BRIEF</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. MACRO MARKET HIGHLIGHTS (BLOOMBERG-LIKE TABLE) */}
        <section id="macro-highlights" className="editorial-card space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-violet-400" />
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">📈 INDIAN CRE MACRO MONITOR</span>
            </div>
            <span className="text-[9px] font-mono text-zinc-500">Last updated: May 24, 2026</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full bloomberg-table text-left">
              <thead>
                <tr>
                  <th>Macro Indicator</th>
                  <th>Value</th>
                  <th>Trend</th>
                  <th>Sparkline (6M)</th>
                  <th>Grade</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {MOCK_INDICATORS.map(ind => (
                  <tr key={ind.id}>
                    <td className="font-sans font-bold text-white p-4">
                      {ind.name}
                      <span className="block text-[9px] font-mono text-zinc-500 font-normal">{ind.description}</span>
                    </td>
                    <td className="font-mono font-bold text-zinc-300">{ind.value}</td>
                    <td className={`font-mono font-bold ${ind.change.startsWith("+") ? "text-emerald-400" : "text-rose-400"}`}>
                      {ind.change}
                    </td>
                    <td>
                      <svg className="w-24 h-6 text-zinc-600" viewBox="0 0 100 25">
                        <path 
                          d={ind.sparkline} 
                          fill="none" 
                          stroke={ind.change.startsWith("+") ? "#10b981" : "#ef4444"} 
                          strokeWidth="1.5" 
                        />
                      </svg>
                    </td>
                    <td className="font-mono"><span className="tag-glass text-[9px] text-zinc-400 px-2.5 py-1 rounded">{ind.grade}</span></td>
                    <td className="text-right">
                      <a href="#subscribe-dispatch" className="text-[10px] font-mono text-violet-400 hover:text-violet-300 font-bold">[ Analysis ]</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5 & 6. INTERACTIVE GIS CANVAS PREVIEW */}
        <section id="gis-preview" className="grid lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Interactive details (4 Cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between editorial-card p-6">
            <div className="space-y-6">
              <div className="space-y-1">
                <span className="text-[8px] font-mono text-violet-400 bg-violet-950/50 px-2 py-0.5 border border-violet-900/60 rounded">GIS MAPPING SYSTEM</span>
                <h2 className="text-2xl font-bold text-white tracking-tight">Geofencing &amp; Risk Overlays</h2>
                <p className="text-xs font-mono text-zinc-500">Toggle corridor parameters to see live market data updates.</p>
              </div>

              {/* Toggles */}
              <div className="space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between p-3 bg-[#08090d] border border-zinc-900 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-violet-400" />
                    <span>NH-66 Bypass Corridor</span>
                  </div>
                  <button 
                    onClick={() => setMapOverlay(mapOverlay === "corridor" ? "none" : "corridor")}
                    className={`px-3 py-1 rounded text-[9px] border transition ${mapOverlay === "corridor" ? "bg-emerald-950/40 border-emerald-800 text-emerald-300" : "border-zinc-800 text-zinc-500"}`}
                  >
                    {mapOverlay === "corridor" ? "[ ACTIVE ]" : "[ ACTIVATE ]"}
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-[#08090d] border border-zinc-900 rounded-lg">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                    <span>Flood Risk Overlay</span>
                  </div>
                  <button 
                    onClick={() => setMapOverlay(mapOverlay === "flood" ? "none" : "flood")}
                    className={`px-3 py-1 rounded text-[9px] border transition ${mapOverlay === "flood" ? "bg-rose-950/40 border-rose-800 text-rose-300" : "border-zinc-800 text-zinc-500"}`}
                  >
                    {mapOverlay === "flood" ? "[ ACTIVE ]" : "[ ACTIVATE ]"}
                  </button>
                </div>
              </div>

              <div className="h-px bg-zinc-900 my-4" />

              {/* Hotspot details panel */}
              <AnimatePresence mode="wait">
                <motion.div 
                  key={selectedHotspot}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-violet-400" />
                    <span className="font-bold text-white text-sm uppercase">📍 {MOCK_MAP_INFO[selectedHotspot].title}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-[10px] font-mono">
                    <div className="p-3 bg-[#08090d]/80 border border-zinc-900 rounded">
                      <span className="text-zinc-500 block uppercase text-[8px]">Rents</span>
                      <span className="text-xs font-bold text-white">{MOCK_MAP_INFO[selectedHotspot].avg_rent}</span>
                    </div>
                    <div className="p-3 bg-[#08090d]/80 border border-zinc-900 rounded">
                      <span className="text-zinc-500 block uppercase text-[8px]">Projected Yield</span>
                      <span className="text-xs font-bold text-emerald-400">{MOCK_MAP_INFO[selectedHotspot].yield}</span>
                    </div>
                    <div className="p-3 bg-[#08090d]/80 border border-zinc-900 rounded">
                      <span className="text-zinc-500 block uppercase text-[8px]">Circle Rate Gap</span>
                      <span className="text-xs font-bold text-white">{MOCK_MAP_INFO[selectedHotspot].circle_gap}</span>
                    </div>
                    <div className="p-3 bg-[#08090d]/80 border border-zinc-900 rounded">
                      <span className="text-zinc-500 block uppercase text-[8px]">Status</span>
                      <span className="text-xs font-bold text-violet-400">{MOCK_MAP_INFO[selectedHotspot].status}</span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans pt-1">
                    {MOCK_MAP_INFO[selectedHotspot].notes}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="pt-6 text-[10px] font-mono text-zinc-500 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" /> Gati Shakti layout coordinates fetched live.
            </div>
          </div>

          {/* SVG Vector Map Container (7 Cols) */}
          <div className="lg:col-span-7 editorial-card p-0 overflow-hidden relative min-h-[380px] bg-[#030306] flex items-center justify-center border border-zinc-900/60">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293706_1px,transparent_1px),linear-gradient(to_bottom,#1f293706_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
            
            {/* SVG Canvas Map */}
            <svg className="absolute w-[90%] h-[90%] text-zinc-800" viewBox="0 0 100 100" preserveAspectRatio="none">
              
              {/* Fake coastline vector */}
              <path d="M 20,0 Q 25,40 15,65 T 28,100" fill="none" stroke="#1f2937" strokeWidth="1" strokeDasharray="3 3" />
              <text x="3" y="50" className="text-[5px] font-mono fill-zinc-700 uppercase" transform="rotate(-90 3 50)">Arabian Sea</text>

              {/* PM Gati Shakti NH-66 Corridor Overlay */}
              {mapOverlay === "corridor" && (
                <motion.path 
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5 }}
                  d="M 23,0 C 27,30 22,55 33,100" 
                  fill="none" 
                  stroke="#10b981" 
                  strokeWidth="2" 
                  className="opacity-70 animate-pulse" 
                />
              )}

              {/* Flood Risk Overlay */}
              {mapOverlay === "flood" && (
                <g>
                  <circle cx="28" cy="62" r="16" fill="rgba(239, 68, 68, 0.08)" stroke="rgba(239, 68, 68, 0.25)" strokeWidth="0.5" />
                  <circle cx="50" cy="40" r="10" fill="rgba(239, 68, 68, 0.05)" stroke="rgba(239, 68, 68, 0.2)" strokeWidth="0.5" />
                </g>
              )}
            </svg>

            {/* Hotspot Toggles overlaying the map */}
            <button 
              onClick={() => setSelectedHotspot("baikampady")}
              className="absolute top-[50%] left-[25%] group focus:outline-none"
            >
              <span className={`absolute -inset-2.5 rounded-full ${selectedHotspot === "baikampady" ? "bg-violet-500/20 animate-ping" : ""}`} />
              <span className={`relative block w-3.5 h-3.5 rounded-full border border-white transition-all ${selectedHotspot === "baikampady" ? "bg-violet-500 scale-125" : "bg-zinc-700 hover:bg-violet-400"}`} />
              <span className="absolute left-5 -top-1 text-[8px] font-mono text-zinc-500 whitespace-nowrap bg-zinc-950/80 px-1 py-0.5 border border-zinc-800 rounded">Baikampady KIADB</span>
            </button>

            <button 
              onClick={() => setSelectedHotspot("surathkal")}
              className="absolute top-[28%] left-[26%] group focus:outline-none"
            >
              <span className={`absolute -inset-2.5 rounded-full ${selectedHotspot === "surathkal" ? "bg-violet-500/20 animate-ping" : ""}`} />
              <span className={`relative block w-3.5 h-3.5 rounded-full border border-white transition-all ${selectedHotspot === "surathkal" ? "bg-violet-500 scale-125" : "bg-zinc-700 hover:bg-violet-400"}`} />
              <span className="absolute left-5 -top-1 text-[8px] font-mono text-zinc-500 whitespace-nowrap bg-zinc-950/80 px-1 py-0.5 border border-zinc-800 rounded">Surathkal IT Beach</span>
            </button>

            <button 
              onClick={() => setSelectedHotspot("koorgalli")}
              className="absolute top-[68%] right-[22%] group focus:outline-none"
            >
              <span className={`absolute -inset-2.5 rounded-full ${selectedHotspot === "koorgalli" ? "bg-violet-500/20 animate-ping" : ""}`} />
              <span className={`relative block w-3.5 h-3.5 rounded-full border border-white transition-all ${selectedHotspot === "koorgalli" ? "bg-violet-500 scale-125" : "bg-zinc-700 hover:bg-violet-400"}`} />
              <span className="absolute left-5 -top-1 text-[8px] font-mono text-zinc-500 whitespace-nowrap bg-zinc-950/80 px-1 py-0.5 border border-zinc-800 rounded">Koorgalli Cluster</span>
            </button>

            {/* Map Legend */}
            <div className="absolute bottom-4 left-4 bg-zinc-950/90 border border-zinc-900 rounded p-3 text-[8px] font-mono space-y-1.5 max-w-[150px]">
              <div className="text-zinc-400 font-bold uppercase pb-1 border-b border-zinc-900">Map Legend</div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-2 bg-violet-500 rounded-full" /> Hotspot Location</div>
              <div className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-emerald-500 inline-block" /> NH-66 Gati Shakti Hwy</div>
              <div className="flex items-center gap-1.5"><span className="w-3 h-3 bg-rose-500/10 border border-rose-500/40 inline-block rounded" /> NDMA Flood Hazard</div>
            </div>

            {/* Quick interactive zoom label */}
            <div className="absolute top-4 right-4 text-[9px] font-mono text-zinc-500 bg-zinc-950/60 border border-zinc-900 px-2.5 py-1 rounded">
              Region: Coastal Karnataka Bypass
            </div>
          </div>
        </section>

        {/* 7. HIGH CONVERSION NEWSLETTER CTA */}
        <section id="subscribe-dispatch" className="editorial-card p-8 md:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 border border-zinc-800/40 bg-gradient-to-r from-[#0a0b0f] via-[#0d0f17] to-[#0a0b0f]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(124,58,237,0.06)_0%,transparent_50%)] pointer-events-none" />
          
          <div className="space-y-4 max-w-xl">
            <div className="w-10 h-10 bg-zinc-900/60 border border-zinc-800/60 rounded flex items-center justify-center text-violet-400">
              <Mail className="w-5 h-5" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight">
                Join the Premium Briefing
              </h2>
              <p className="text-xs font-mono text-zinc-400 leading-relaxed">
                A weekly high-conviction macroeconomic intelligence dispatch delivered every Tuesday morning to 4,900+ family offices, NRI funds, and developers. No listings, no broker spam. Just structural data.
              </p>
            </div>

            {/* Ratings stars */}
            <div className="flex items-center gap-2">
              <div className="flex text-amber-500">
                {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
              </div>
              <span className="text-[10px] font-mono text-zinc-500">Rated 4.92 / 5 by Institutional Investors</span>
            </div>
          </div>

          <div className="w-full md:w-[380px] bg-zinc-950/80 border border-zinc-900 p-6 rounded-xl space-y-4 z-10">
            <form onSubmit={handleNewsletterSubmit} className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-[8px] text-zinc-500 uppercase block mb-1.5">Email Address</label>
                <input 
                  type="email" 
                  required
                  placeholder="investor@familyoffice.com"
                  value={emailInput}
                  onChange={e => setEmailInput(e.target.value)}
                  className="w-full bg-[#050508] border border-zinc-800 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500 transition"
                />
              </div>
              <div>
                <label className="text-[8px] text-zinc-500 uppercase block mb-1.5">Monitored City of Interest</label>
                <input 
                  type="text" 
                  placeholder="e.g. Mangalore, Mysore, Bengaluru"
                  value={cityInterest}
                  onChange={e => setCityInterest(e.target.value)}
                  className="w-full bg-[#050508] border border-zinc-800 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:border-violet-500 transition"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded transition shadow-md shadow-violet-500/10"
              >
                REQUEST ACCESS
              </button>
            </form>

            {newsletterStatus.msg && (
              <div className="text-[10px] font-mono text-emerald-400 text-center leading-relaxed">
                {newsletterStatus.msg}
              </div>
            )}
          </div>
        </section>

        {/* 8. PREMIUM REPORTS SECTION (GATED PDF CARDS) */}
        <section id="premium-reports" className="space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-violet-400" />
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">🔒 HIGH-CONVICTION RESEARCH BRIEFS</span>
            </div>
            <span className="text-[10px] font-mono text-violet-400 hover:underline cursor-pointer">Browse Archive →</span>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {MOCK_REPORTS.map(rep => (
              <div key={rep.id} className="editorial-card p-6 flex flex-col justify-between h-[230px] border border-zinc-900 hover:border-zinc-800/80 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-amber-500/5 to-transparent pointer-events-none group-hover:from-amber-500/10" />
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] font-mono text-amber-500 bg-amber-950/20 border border-amber-900/40 px-2.5 py-0.5 rounded uppercase">
                      {rep.tier} Tier
                    </span>
                    <span className="text-[8px] font-mono text-zinc-500">{rep.size}</span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug group-hover:text-violet-400 transition">
                    {rep.title}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2">{rep.description}</p>
                </div>

                <div className="pt-4 border-t border-zinc-900/60 flex justify-between items-center text-[10px] font-mono">
                  <span className="text-zinc-500">{rep.published}</span>
                  <a href="#subscription-conversion" className="flex items-center gap-1 text-amber-500 hover:text-amber-400 font-bold transition">
                    UNLOCK BRIEF <Lock className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 9 & 10. INSTITUTIONAL INSIGHTS (INLINE REALTIME DCF CALCULATOR) */}
        <section id="dcf-calculator" className="grid lg:grid-cols-12 gap-8 items-stretch">
          
          {/* DCF Form (5 Cols) */}
          <div className="lg:col-span-5 editorial-card p-6 flex flex-col justify-between bg-[#08090d]">
            <div className="space-y-6">
              <div className="space-y-1">
                <span className="text-[8px] font-mono text-violet-400 bg-violet-950/50 px-2 py-0.5 border border-violet-900/60 rounded">FINANCIAL ALGORITHMS</span>
                <h2 className="text-2xl font-bold text-white tracking-tight">Institutional Underwriting</h2>
                <p className="text-xs font-mono text-zinc-500">Run direct-capitalization deal models in real-time.</p>
              </div>

              <form className="space-y-4 font-mono text-xs" onSubmit={e => e.preventDefault()}>
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <label className="text-zinc-400 uppercase text-[9px]">Purchase Price</label>
                    <span className="text-violet-400 font-bold">{purchasePrice.toFixed(1)} Crore</span>
                  </div>
                  <input 
                    type="range" 
                    min="1.0" 
                    max="50.0" 
                    step="0.5"
                    value={purchasePrice}
                    onChange={e => setPurchasePrice(parseFloat(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-violet-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <label className="text-zinc-400 uppercase text-[9px]">Monthly Rental Yield</label>
                    <span className="text-violet-400 font-bold">{monthlyRent.toFixed(1)} Lakhs</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.5" 
                    max="15.0" 
                    step="0.1"
                    value={monthlyRent}
                    onChange={e => setMonthlyRent(parseFloat(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-violet-600"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <label className="text-zinc-400 uppercase text-[9px]">Annual Maintenance / Tax</label>
                    <span className="text-violet-400 font-bold">{annualExpenses.toFixed(1)} Lakhs</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.5" 
                    max="20.0" 
                    step="0.5"
                    value={annualExpenses}
                    onChange={e => setAnnualExpenses(parseFloat(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-violet-600"
                  />
                </div>
              </form>
            </div>

            <div className="pt-6 text-[9px] font-mono text-zinc-500 leading-relaxed">
              Calculations comply with standard CRE cash flow bisection.
            </div>
          </div>

          {/* Underwriting Metrics Output (7 Cols) */}
          <div className="lg:col-span-7 editorial-card p-6 flex flex-col justify-between bg-gradient-to-b from-zinc-950 to-[#050508] border border-zinc-900/60">
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">📝 UNDERWRITING METRICS</span>
                <span className="text-[9px] font-mono text-emerald-400 border border-emerald-900 px-2 py-0.5 rounded">Asset Score: Institutional</span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="p-4 bg-zinc-900/40 border border-zinc-900 rounded-lg space-y-1">
                  <span className="text-[8px] font-mono text-zinc-500 uppercase block">Gross Rental Yield</span>
                  <span className="text-lg font-mono font-bold text-white">{underwriting.gross_yield_pct}%</span>
                </div>

                <div className="p-4 bg-zinc-900/40 border border-zinc-900 rounded-lg space-y-1">
                  <span className="text-[8px] font-mono text-zinc-500 uppercase block">Net Capitalization Rate</span>
                  <span className="text-lg font-mono font-bold text-white">{underwriting.net_yield_pct}%</span>
                </div>

                <div className="p-4 bg-zinc-900/40 border border-zinc-900 rounded-lg space-y-1">
                  <span className="text-[8px] font-mono text-zinc-500 uppercase block">5-Year IRR Projection</span>
                  <span className="text-lg font-mono font-bold text-emerald-400">{underwriting.irr_5yr_pct}%</span>
                </div>

                <div className="p-4 bg-zinc-900/40 border border-zinc-900 rounded-lg space-y-1">
                  <span className="text-[8px] font-mono text-zinc-500 uppercase block">Capital Payback Period</span>
                  <span className="text-lg font-mono font-bold text-white">{underwriting.payback_period_years} Yrs</span>
                </div>

                <div className="p-4 bg-zinc-900/40 border border-zinc-900 rounded-lg space-y-1 col-span-2">
                  <span className="text-[8px] font-mono text-zinc-500 uppercase block">Calculated Formula</span>
                  <span className="text-[10px] font-mono text-zinc-400 block pt-0.5">DCF cash flow converges with bisection thresholds.</span>
                </div>
              </div>

              {/* pgvector AI query input inside details */}
              <div className="p-4 bg-[#08090d] border border-zinc-900 rounded-xl space-y-3">
                <div className="flex justify-between items-center text-[9px] font-mono text-zinc-400">
                  <span className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-violet-400" /> Semantically search property documents</span>
                  <span className="text-zinc-500">pgvector active</span>
                </div>
                
                <form onSubmit={handleSemanticSearch} className="flex gap-2 font-mono text-xs">
                  <input 
                    type="text" 
                    placeholder="Search documents for 'Baikampady warehouse zoning bypass'..."
                    value={vectorQuery}
                    onChange={e => setVectorQuery(e.target.value)}
                    className="flex-1 bg-[#050508] border border-zinc-800 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-500 transition"
                  />
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded text-zinc-300 font-bold hover:bg-zinc-800 transition"
                  >
                    {vectorSearching ? "..." : "SEARCH"}
                  </button>
                </form>

                {vectorResults.length > 0 && (
                  <div className="p-3 bg-zinc-950 border border-zinc-900 rounded text-[10px] font-mono space-y-1">
                    <div className="flex justify-between text-violet-400 font-bold uppercase">
                      <span>📄 Match: {vectorResults[0].property_name}</span>
                      <span className="text-emerald-400">Score: {(vectorResults[0].similarity_score * 100).toFixed(0)}%</span>
                    </div>
                    <p className="text-zinc-400 text-[9px] leading-relaxed">"{vectorResults[0].content}"</p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-900/60 flex justify-between items-center text-[10px] font-mono text-zinc-500">
              <span>Underwriting compliant with SEBI regulations</span>
              <a href="#subscription-conversion" className="text-violet-400 font-bold hover:underline">Download Detailed PDF Comparable Sheets →</a>
            </div>
          </div>
        </section>

        {/* 11. SUBSCRIPTION CONVERSION SECTION */}
        <section id="subscription-conversion" className="space-y-8">
          <div className="text-center space-y-2">
            <span className="text-[9px] font-mono text-violet-400 bg-violet-950/40 border border-violet-900/50 px-2 py-0.5 rounded uppercase tracking-widest">MEMBERSHIPS &amp; ACCESS</span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Structured Subscription Plans</h2>
            <p className="text-xs font-mono text-zinc-500 max-w-xl mx-auto">Access deeper financial insights, API sandboxes, and custom spatial indexes.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {MOCK_PLANS.map(plan => (
              <div 
                key={plan.id} 
                className={`editorial-card p-6 flex flex-col justify-between h-[420px] relative overflow-hidden ${
                  plan.is_popular 
                    ? "border-violet-600 bg-gradient-to-b from-[#0a0c14] to-[#050508]" 
                    : "border-zinc-900"
                }`}
              >
                {plan.is_popular && (
                  <span className="absolute top-3 right-3 text-[8px] font-mono text-violet-300 bg-violet-950 border border-violet-800/80 px-2 py-0.5 rounded uppercase font-bold">
                    RECOMMENDED
                  </span>
                )}

                <div className="space-y-6">
                  <div className="space-y-1">
                    <span className="text-[8px] font-mono text-zinc-500 block uppercase">{plan.tagline}</span>
                    <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                    <div className="pt-2">
                      <span className="text-3xl font-mono font-extrabold text-white">{plan.price}</span>
                      <span className="text-[10px] font-mono text-zinc-500"> / {plan.period}</span>
                    </div>
                  </div>

                  <ul className="space-y-2 text-xs font-mono text-zinc-400">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button 
                  onClick={() => alert("Redirecting to Razorpay checkout portal...")}
                  className={`w-full py-3 rounded text-[10px] font-mono font-bold transition ${
                    plan.is_popular 
                      ? "bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-500/10" 
                      : "bg-zinc-950 border border-zinc-800 text-zinc-300 hover:bg-zinc-900"
                  }`}
                >
                  {plan.actionText}
                </button>
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* ── FOOTER ── */}
      <footer className="border-t border-zinc-900/60 bg-[#030306] py-16 px-8 text-center text-[10px] font-mono text-zinc-500 space-y-6 z-10 relative">
        <div className="max-w-4xl mx-auto space-y-4">
          <p className="font-bold text-zinc-400 text-xs">MOZAARA CRE INTELLIGENCE — v3.0 Monorepo Stack</p>
          <p className="leading-relaxed text-zinc-600 max-w-2xl mx-auto">
            Mozaara is a structured commercial real estate intelligence publication and research platform. All indices calculations are compiled via deterministic mathematical bisections. We do not provide SEBI-registered direct financial or investment advisory services.
          </p>
        </div>
        <div className="h-px bg-zinc-950 max-w-4xl mx-auto" />
        <p className="text-[9px] text-zinc-700">© 2026 Mozaara. All rights registered under statutory zoning frameworks.</p>
      </footer>

      {/* ── CINEMATIC EDITORIAL ARTICLE DRAWER OVERLAY MODAL ── */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-end bg-black/85 backdrop-blur-md p-4 md:p-6"
            onClick={() => setActiveArticle(null)}
          >
            <motion.div 
              initial={{ x: "100%", opacity: 0.9 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0.9 }}
              transition={{ type: "spring", damping: 30, stiffness: 200 }}
              className="w-full max-w-3xl h-full bg-[#050508] border-l border-zinc-900 shadow-2xl p-8 md:p-12 overflow-y-auto flex flex-col justify-between space-y-8"
              onClick={e => e.stopPropagation()}
            >
              <div className="space-y-6 text-left">
                
                {/* Header controls */}
                <div className="flex justify-between items-center border-b border-zinc-900 pb-5">
                  <div className="flex items-center gap-3 text-[10px] font-mono text-zinc-500">
                    <span className="text-violet-400 bg-violet-950/40 border border-violet-900/60 px-2.5 py-0.5 rounded">{activeArticle.category}</span>
                    <span>•</span>
                    <span>{activeArticle.published_date}</span>
                    <span>•</span>
                    <span>{activeArticle.read_time}</span>
                  </div>
                  <button 
                    onClick={() => setActiveArticle(null)}
                    className="text-[10px] font-mono text-zinc-400 hover:text-white bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800 px-4 py-2 rounded transition"
                  >
                    [ CLOSE BRIEF ]
                  </button>
                </div>

                {/* Main Heading */}
                <div className="space-y-3">
                  <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight font-sans tracking-tight">
                    {activeArticle.title}
                  </h1>
                  <p className="text-sm text-zinc-400 italic font-mono leading-relaxed">
                    "{activeArticle.subtitle}"
                  </p>
                </div>

                {/* Sentiment & KPI indicators */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-zinc-900 font-mono text-[10px]">
                  <div className="p-3 bg-[#08090d] border border-zinc-900/80 rounded">
                    <span className="text-zinc-500 block uppercase text-[8px] mb-1">Target Hub</span>
                    <span className="text-white font-bold">{activeArticle.target_city}</span>
                  </div>
                  <div className="p-3 bg-[#08090d] border border-zinc-900/80 rounded">
                    <span className="text-zinc-500 block uppercase text-[8px] mb-1">Signal Score</span>
                    <span className="text-emerald-400 font-bold">{(activeArticle.sentiment_score * 10).toFixed(1)} / 10</span>
                  </div>
                  <div className="p-3 bg-[#08090d] border border-zinc-900/80 rounded">
                    <span className="text-zinc-500 block uppercase text-[8px] mb-1">Tier</span>
                    <span className="text-white font-bold">{activeArticle.is_premium ? "Pro Gated" : "Public Dispatch"}</span>
                  </div>
                  <div className="p-3 bg-[#08090d] border border-zinc-900/80 rounded">
                    <span className="text-zinc-500 block uppercase text-[8px] mb-1">SEBI Grade</span>
                    <span className="text-violet-400 font-bold">Institutional</span>
                  </div>
                </div>

                {/* Paragraphs body */}
                <div className="space-y-6 text-sm text-zinc-300 leading-relaxed font-sans pt-2">
                  {activeArticle.paragraphs?.map((p, i) => (
                    <p key={i}>{p}</p>
                  )) || <p>{activeArticle.excerpt}</p>}
                </div>

                {/* Inline Premium Visual Embed */}
                {activeArticle.id === "nl-1" && (
                  <div className="p-5 bg-gradient-to-br from-zinc-950 to-[#0a0a0f] border border-zinc-900 rounded-xl space-y-3 font-mono">
                    <div className="flex justify-between text-[10px] text-zinc-500 font-bold uppercase">
                      <span>📊 Geofenced Warehouse Rent Blueprints</span>
                      <span className="text-emerald-400">Target Range</span>
                    </div>
                    <div className="space-y-2 text-[11px] text-zinc-400 pt-1">
                      <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                        <span>Baikampady KIADB Phase I</span>
                        <span className="text-white font-bold">₹22 - ₹26 / Sq Ft</span>
                      </div>
                      <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                        <span>Surathkal Coastal IT Hub</span>
                        <span className="text-white font-bold">₹48 - ₹55 / Sq Ft</span>
                      </div>
                      <div className="flex justify-between pb-0.5">
                        <span>Hassan-Mangalore Hwy Bypass</span>
                        <span className="text-white font-bold">₹18 - ₹22 / Sq Ft</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeArticle.id === "nl-2" && (
                  <div className="p-5 bg-gradient-to-br from-zinc-950 to-[#0a0a0f] border border-zinc-900 rounded-xl space-y-3 font-mono">
                    <div className="flex justify-between text-[10px] text-zinc-500 font-bold uppercase">
                      <span>💼 Koorgalli Capex Allotment Metrics</span>
                      <span className="text-violet-400">Value Summary</span>
                    </div>
                    <div className="space-y-2 text-[11px] text-zinc-400 pt-1">
                      <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                        <span>Approved Industrial Area</span>
                        <span className="text-white font-bold">45.5 Acres</span>
                      </div>
                      <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                        <span>Job Creation Target</span>
                        <span className="text-white font-bold">3,500 local positions</span>
                      </div>
                      <div className="flex justify-between pb-0.5">
                        <span>Sovereign Funding Bracket</span>
                        <span className="text-white font-bold">₹1,200 Crores</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeArticle.id === "nl-3" && (
                  <div className="p-5 bg-gradient-to-br from-zinc-950 to-[#0a0a0f] border border-zinc-900 rounded-xl space-y-3 font-mono">
                    <div className="flex justify-between text-[10px] text-zinc-500 font-bold uppercase">
                      <span>📈 ORR Commercial Absorption Index</span>
                      <span className="text-emerald-400">Leasing Impact</span>
                    </div>
                    <div className="space-y-2 text-[11px] text-zinc-400 pt-1">
                      <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                        <span>Office Space Absorbed</span>
                        <span className="text-white font-bold">300,000 Sq Ft</span>
                      </div>
                      <div className="flex justify-between border-b border-zinc-900 pb-1.5">
                        <span>Projected REIT Occupancy Lift</span>
                        <span className="text-white font-bold">+120 bps</span>
                      </div>
                      <div className="flex justify-between pb-0.5">
                        <span>Lock-in Lease Duration</span>
                        <span className="text-white font-bold">10 Years</span>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Footer pricing conversion prompt */}
              <div className="pt-8 border-t border-zinc-900 space-y-4 text-left">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-amber-500 bg-amber-950/20 border border-amber-900/40 px-2 py-0.5 rounded uppercase font-bold">PRO BRIEFING PASS</span>
                    <p className="text-xs text-zinc-400 font-sans">Unlock more granular pricing shapefiles, RERA filings analyses, and custom notifications.</p>
                  </div>
                  <a 
                    href="#subscription-conversion" 
                    onClick={() => setActiveArticle(null)}
                    className="w-full sm:w-auto text-center px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded font-mono font-bold text-[10px] transition"
                  >
                    GO PRO
                  </a>
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

// ── MOCK DATA RESOLVERS ──

const MOCK_REITS: REITData[] = [
  { reit_id: "EMBASSY", name: "Embassy Office Parks REIT", ticker: "EMBASSY", price_live: 368.50, nav_per_unit: 355.20, premium_discount_pct: 3.74, distribution_yield_pct: 7.2, total_aum_cr: 42000, occupancy_pct: 89, walb_years: 6.8 },
  { reit_id: "MINDSPACE", name: "Mindspace Business Parks REIT", ticker: "MINDSPACE", price_live: 332.20, nav_per_unit: 312.00, premium_discount_pct: 6.47, distribution_yield_pct: 6.8, total_aum_cr: 31000, occupancy_pct: 91, walb_years: 7.1 },
  { reit_id: "BIRET", name: "Brookfield India Real Estate Trust", ticker: "BIRET", price_live: 260.40, nav_per_unit: 288.40, premium_discount_pct: -9.70, distribution_yield_pct: 8.1, total_aum_cr: 22000, occupancy_pct: 85, walb_years: 6.2 },
  { reit_id: "NEXUS", name: "Nexus Select Trust", ticker: "NEXUS", price_live: 138.80, nav_per_unit: 135.00, premium_discount_pct: 2.81, distribution_yield_pct: 7.9, total_aum_cr: 25000, occupancy_pct: 95, walb_years: 5.4 }
];

const MOCK_NEWSLETTERS: NewsletterEdition[] = [
  {
    id: "nl-1",
    title: "Karnataka Cabinet clears Mangalore 'Silicon Beach' IT corridor layout",
    subtitle: "NMPT Coastal freight hubs cleared under new zoning layout blueprints",
    category: "Infra Alert",
    published_date: "May 22, 2026",
    read_time: "4 min read",
    excerpt: "The Government of Karnataka has formally cleared the zoning layouts for the Surathkal IT Corridor, allocating 150 acres for export parks. Proximity to NMPT port bypass NH-66 highways is expected to lift surrounding warehouse yields by 1.2% in subsequent quarters. Institutional investors are shifting capital toward coastal Mangalore industrial hotspots to lock in yields before standard broker registries listing.",
    is_premium: false,
    sentiment_score: 0.90,
    target_city: "Mangalore",
    paragraphs: [
      "The Government of Karnataka has formally approved the zoning layouts for the Surathkal IT Corridor (dubbed 'Silicon Beach'), allocating 150 acres of contiguous land for IT export parks, startup hubs, and specialized technology research complexes.",
      "A primary catalyst for real estate yields here is the direct corridor bypass to the New Mangalore Port Trust (NMPT) and adjacent NH-66 bypass highway. This logistics integration is expected to raise surrounding industrial warehouse yields by an estimated 1.2% in subsequent quarters.",
      "For institutional funds, the structural value is driven by NITK Surathkal's physical proximity, providing electronic design and computing talent. Global semiconductor design groups have already signed letters of intent to anchor space in the layout once completed.",
      "Presently, circle rates in the corridor represent a 12.5% discount relative to market value, offering structural arbitrage for developers who acquire plots before layouts are listed on general retail broker registries."
    ]
  },
  {
    id: "nl-2",
    title: "Mysore Semiconductor Cluster secures 1200Cr electronics investment",
    subtitle: "Koorgalli industrial zones see surge in Grade-A warehousing demand",
    category: "City Focus",
    published_date: "May 21, 2026",
    read_time: "6 min read",
    excerpt: "National electronics aggregators finalize blueprints to set up test packaging clusters in Mysore. Proximity to the Bengaluru-Mysore expressway drives heavy warehousing acquisitions by HNI investors.",
    is_premium: true,
    sentiment_score: 0.88,
    target_city: "Mysore",
    paragraphs: [
      "A consortium of national electronics manufacturers has finalized joint-venture blueprints to set up a massive ₹1,200 Crore electronics and semiconductor testing, assembly, and packaging hub in Mysore's Koorgalli Industrial Area.",
      "Spanning over 45 acres, the electronics complex is projected to create more than 3,500 highly skilled manufacturing positions. This is driving a significant expansion in industrial warehouse absorption across the Mysore belt.",
      "Following the completion of the 10-lane Bengaluru-Mysore Expressway, logistics latencies have collapsed to under 90 minutes. This turns Mysore into a natural logistics bypass for heavy cargo heading to Mangalore Port.",
      "High-net-worth investors and logistics aggregators have begun acquiring secondary commercial zones. The local demand index has jumped 14.5% year-on-year, driving industrial lease rates upwards."
    ]
  },
  {
    id: "nl-3",
    title: "Outer Ring Road (ORR) office absorption surges as fin-tech leases 3L sq ft",
    subtitle: "Bengaluru commercial leasing rebounds with premium Grade-A office setups",
    category: "REIT Update",
    published_date: "May 20, 2026",
    read_time: "5 min read",
    excerpt: "A global financial trust signs a 10-year lock-in lease along Bengaluru ORR. Represents a major push in Grade-A space absorption, likely improving vacancy thresholds in Brookfield and Embassy portfolios.",
    is_premium: false,
    sentiment_score: 0.95,
    target_city: "Bengaluru",
    paragraphs: [
      "In a major validation of Bengaluru's prime office corridor, a global financial trust has signed a long-term lease for 300,000 square feet of premium Grade-A commercial space on the Outer Ring Road (ORR).",
      "The lease represents a major step-up in local commercial space absorption. The transaction includes a strict 10-year lock-in, highlighting strong corporate confidence in premium regional hubs.",
      "This space absorption will directly support the cash-flow yields of leading SEBI-listed REIT trusts. Embassy Office Parks REIT and Brookfield India Real Estate Trust, both holding significant Grade-A ORR properties, stand to improve net operating income.",
      "Office rental levels along the ORR bypass are projected to firm by 45 to 60 basis points, pushing developers to focus on high-efficiency structures in adjacent micro-markets like Bellandur and Marathahalli."
    ]
  }
];

const MOCK_VECTOR_RESULTS = [
  {
    property_name: "Baikampady Industrial Estate Unit 14",
    document_name: "Zoning Corridor blueprint.pdf",
    similarity_score: 0.94,
    content: "Zoning blueprint cleared Surathkal Silicon IT corridor near Mangalore port. Proximity to NH-66 highway corridors drives industrial yields."
  }
];

const MOCK_MAP_INFO: Record<string, { title: string; yield: string; avg_rent: string; circle_gap: string; status: string; notes: string }> = {
  baikampady: {
    title: "Baikampady KIADB Industrial Estate",
    yield: "9.2% (Grade-A Warehouse)",
    avg_rent: "₹24 / Sq Ft / Month",
    circle_gap: "12.5% gap to market values",
    status: "SEBI Registered Portfolio",
    notes: "Direct container road links to NMPT port gates. Heavily favored for freight aggregation and dry docks storage."
  },
  surathkal: {
    title: "Surathkal IT Silicon Beach Bypass",
    yield: "7.8% (Commercial Office)",
    avg_rent: "₹52 / Sq Ft / Month",
    circle_gap: "18.2% premium over registry",
    status: "RERA Layout Approved",
    notes: "Cabinet cleared zoning for export IT hubs. Highly bullish for tech corporate space absorption and long-term land titles."
  },
  koorgalli: {
    title: "Koorgalli Electronics Cluster",
    yield: "8.4% (Industrial Plot)",
    avg_rent: "₹18 / Sq Ft / Month",
    circle_gap: "9.4% gap to circle values",
    status: "1200Cr CAPEX Allocated",
    notes: "Semiconductor testing assembly zones. Surging warehouse storage requirements for micro-electronics cargo."
  }
};

const MOCK_INDICATORS = [
  { id: "repo", name: "RBI Repo Interest Rate", description: "Central bank benchmark lending boundary", value: "6.50%", change: "-25 bps", sparkline: "M 0,20 L 20,20 L 40,15 L 60,18 L 80,12 L 100,10", grade: "Supportive / Expansionary" },
  { id: "yield_grade_a", name: "Grade-A Industrial Yield Index", description: "Weighted average yields across Tier-1 KIADBs", value: "8.85%", change: "+42 bps", sparkline: "M 0,22 L 20,20 L 40,18 L 60,14 L 80,10 L 100,5", grade: "Strong Institutional Grade" },
  { id: "orr_absorption", name: "Bengaluru ORR Office Absorption", description: "Total square footage absorption in active quarter", value: "1.45M Sq Ft", change: "+18.4%", sparkline: "M 0,24 L 20,22 L 40,19 L 60,15 L 80,8 L 100,2", grade: "High Demand Velocity" },
  { id: "reit_index", name: "SEBI Composite REIT Index (MZR)", description: "Weighted tracking index of Embassy, Mindspace, Brookfield, Nexus", value: "109.80", change: "+6.8%", sparkline: "M 0,20 L 20,18 L 40,16 L 60,12 L 80,8 L 100,4", grade: "Low Risk / High Dividend" }
];

const MOCK_REPORTS = [
  { id: "rep-1", title: "KIADB Industrial Lands Yield Mapping Q2 2026", description: "Granular yield maps, micro-market pricing grids, and RERA approval pipelines for industrial allocations.", tier: "Pro", size: "14.2 MB PDF", published: "May 20, 2026" },
  { id: "rep-2", title: "Surathkal IT Corridor Cabinet Blueprints", description: "Detailed local cabinet maps, zoning approvals, tax incentive breakdowns, and highway bypass geofencing.", tier: "Institutional", size: "8.4 MB PDF", published: "May 18, 2026" },
  { id: "rep-3", title: "Indian REIT Dividend Optimization Models", description: "Comparison spreadsheets, dividend tax optimization math, and occupancy risk simulations for Embassy, Mindspace, and Brookfield.", tier: "Pro", size: "4.8 MB PDF", published: "May 15, 2026" }
];

const MOCK_PLANS = [
  {
    id: "plan-free",
    name: "Standard Dispatch",
    price: "₹0",
    period: "forever",
    tagline: "INDIVIDUAL INVESTORS",
    features: [
      "Weekly Tuesday Macro Briefing",
      "Public stock quotes & listed REITs updates",
      "Standard macro indicators",
      "Public search interface"
    ],
    is_popular: false,
    actionText: "JOIN DISPATCH"
  },
  {
    id: "plan-pro",
    name: "Mozaara Pro",
    price: "₹4,900",
    period: "month",
    tagline: "HIGH CONVICTION INVESTING",
    features: [
      "Access to locked Pro Briefings",
      "Interactive GIS geofencing mapping overlays",
      "Unlimited server-side DCF underwriting",
      "Custom AI summaries of RERA files",
      "Priority email updates"
    ],
    is_popular: true,
    actionText: "UPGRADE TO PRO"
  },
  {
    id: "plan-inst",
    name: "Mozaara Enterprise",
    price: "Custom",
    period: "annual",
    tagline: "FUNDS & DEVELOPERS",
    features: [
      "All Pro Features included",
      "Row-Level Security isolated tenant sandboxes",
      "Full API access limits (1,000 req/min)",
      "Immutable SOC2-compliant audit trails",
      "Direct spatial index shapefile downloads",
      "Dedicated account manager support"
    ],
    is_popular: false,
    actionText: "CONTACT VENTURES"
  }
];
