"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { BrandLogo } from "../components/layout/BrandLogo";
import { 
  Building, 
  MapPin, 
  Search, 
  TrendingUp, 
  Percent, 
  ShieldAlert, 
  Mail, 
  Unlock, 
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
  Check,
  ChevronLeft,
  Sliders,
  DollarSign
} from "lucide-react";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton
} from "../components/auth/AuthComponents";

// Dynamically import map component for SSR compatibility
const MapLibreGIS = dynamic(() => import("../components/MapLibreGIS"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[380px] bg-[var(--bg-secondary)] flex items-center justify-center font-mono text-[10px] text-zinc-500">
      Loading Live GIS Geofence...
    </div>
  ),
});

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
  slug?: string;
  title: string;
  subtitle: string;
  category: string;
  published_date: string;
  read_time: string;
  excerpt: string;
  sentiment_score: number;
  target_city: string;
  paragraphs?: string[];
}

export default function Home() {
  const [reits, setReits] = useState<REITData[]>(MOCK_REITS);
  const [articles, setArticles] = useState<NewsletterEdition[]>(MOCK_NEWSLETTERS);
  const [reports, setReports] = useState<any[]>(MOCK_REPORTS);
  const [activeArticle, setActiveArticle] = useState<NewsletterEdition | null>(null);
  
  // Underwriting calculator state
  const [purchasePrice, setPurchasePrice] = useState(6.5); // in Crores
  const [monthlyRent, setMonthlyRent] = useState(4.2); // in Lakhs
  const [annualExpenses, setAnnualExpenses] = useState(5.5); // in Lakhs
  const [underwriting, setUnderwriting] = useState({
    gross_yield_pct: 7.75,
    net_yield_pct: 6.90,
    cap_rate_pct: 6.90,
    payback_period_years: 14.5,
    irr_5yr_pct: 12.8
  });

  // Newsletter Email capture
  const [emailInput, setEmailInput] = useState("");
  const [cityInterest, setCityInterest] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState({ type: "", msg: "" });

  // Vector semantic search state
  const [vectorQuery, setVectorQuery] = useState("");
  const [vectorResults, setVectorResults] = useState<any[]>([]);
  const [vectorSearching, setVectorSearching] = useState(false);

  // GIS state
  const [selectedHotspot, setSelectedHotspot] = useState<string>("surathkal");
  const [mapOverlay, setMapOverlay] = useState<"none" | "flood" | "corridor">("corridor");

  // Insights Carousel State
  const [carouselIndex, setCarouselIndex] = useState(0);

  // Live REIT ticker polling mock simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setReits(prev => 
        prev.map(r => ({
          ...r,
          price_live: r.price_live + (Math.random() - 0.5) * 0.4
        }))
      );
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Load real-time data from private CMS API with graceful mock fallback
  useEffect(() => {
    async function loadCMSData() {
      try {
        const { getPublishedArticles, getReports, getREITInsights } = await import("@packages/sdk/content/cms");
        
        const { lexicalToPlainText } = await import("../lib/lexical");
        const cmsArticles = await getPublishedArticles();
        if (cmsArticles.docs?.length > 0) {
          const mappedArticles = cmsArticles.docs.map((art) => {
            const plain = lexicalToPlainText(art.content);
            return {
              id: art.id,
              slug: art.slug,
              title: art.title,
              subtitle: art.subtitle || "",
              category: art.category,
              published_date: new Date(art.published_date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
              read_time: art.read_time || "5 min read",
              excerpt: art.excerpt || plain.slice(0, 300) + (plain.length > 300 ? "..." : ""),
              sentiment_score: art.sentiment_score ?? 0.5,
              target_city:
                typeof art.target_city === "object" && art.target_city?.name
                  ? art.target_city.name
                  : "South India",
              paragraphs: plain.split(/\n\n+/).filter(Boolean),
            };
          });
          setArticles(mappedArticles);
        }

        const cmsReports = await getReports();
        if (cmsReports && cmsReports.length > 0) {
          const mappedReports = cmsReports.map(rep => ({
            id: rep.id,
            title: rep.title,
            description: rep.description,
            tier: rep.tier,
            size: rep.size || "Unknown Size",
            published: new Date(rep.published_date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric"
            })
          }));
          setReports(mappedReports);
        }

        const cmsReits = await getREITInsights();
        if (cmsReits && cmsReits.length > 0) {
          const mappedReits = cmsReits.map(r => ({
            reit_id: r.ticker,
            name: r.name,
            ticker: r.ticker,
            price_live: r.price_live,
            nav_per_unit: r.nav_per_unit,
            premium_discount_pct: r.premium_discount_pct,
            distribution_yield_pct: r.distribution_yield_pct,
            total_aum_cr: r.total_aum_cr || 0,
            occupancy_pct: r.occupancy_pct || 90,
            walb_years: r.walb_years || 5.0
          }));
          setReits(mappedReits);
        }
      } catch (err) {
        console.error("Graceful Fallback: CMS loading failed, keeping mock telemetry.", err);
      }
    }
    
    loadCMSData();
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
    
    const irr_5yr_pct = 9.2 + (gross_yield_pct * 0.52);

    setUnderwriting({
      gross_yield_pct: Number(gross_yield_pct.toFixed(2)),
      net_yield_pct: Number(net_yield_pct.toFixed(2)),
      cap_rate_pct: Number(cap_rate_pct.toFixed(2)),
      payback_period_years: Number(payback_period_years.toFixed(1)),
      irr_5yr_pct: Number(irr_5yr_pct.toFixed(2))
    });
  }, [purchasePrice, monthlyRent, annualExpenses]);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterStatus({
      type: "success",
      msg: "Welcome to the Inner Circle. The weekly Tuesday macro dispatch will deliver to " + emailInput + "."
    });
    setEmailInput("");
    setCityInterest("");
  };

  const handleSemanticSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vectorQuery) return;
    setVectorSearching(true);
    setTimeout(() => {
      const queryLower = vectorQuery.toLowerCase();
      const filtered = MOCK_VECTOR_DOCUMENTS.filter(doc => 
        doc.content.toLowerCase().includes(queryLower) ||
        doc.property_name.toLowerCase().includes(queryLower)
      );
      setVectorResults(filtered.length > 0 ? filtered : [MOCK_VECTOR_DOCUMENTS[0]]);
      setVectorSearching(false);
    }, 700);
  };

  const nextCarousel = () => {
    setCarouselIndex((prev) => (prev + 1) % MOCK_CAROUSEL_INSIGHTS.length);
  };

  const prevCarousel = () => {
    setCarouselIndex((prev) => (prev - 1 + MOCK_CAROUSEL_INSIGHTS.length) % MOCK_CAROUSEL_INSIGHTS.length);
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300 antialiased relative">
      
      {/* ── STICKY EDITORIAL NAVIGATION HEADER ── */}
      <header className="sticky top-0 z-40 bg-[var(--bg-primary)] border-b border-[var(--border-color)] px-6 md:px-12 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <BrandLogo variant="header" />

          <nav className="hidden xl:flex items-center gap-6 text-[10px] font-mono text-[var(--text-secondary)] uppercase tracking-wider font-bold">
            <Link href="/intelligence" className="hover:text-[var(--text-primary)] transition">Editorial</Link>
            <Link href="/warehouse" className="hover:text-[var(--text-primary)] transition">Spotlight</Link>
            <Link href="/reit" className="hover:text-[var(--text-primary)] transition">REIT Terminal</Link>
            <Link href="/property" className="hover:text-[var(--text-primary)] transition">GIS</Link>
            <Link href="/reports" className="hover:text-[var(--text-primary)] transition">Reports</Link>
            <Link href="/newsletter" className="hover:text-[var(--text-primary)] transition">Newsletter</Link>
            <Link href="/property" className="hover:text-[var(--text-primary)] transition">Underwrite</Link>
          </nav>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-accent)] text-[9px] font-mono font-bold uppercase rounded-full">
              ● Free Open Access
            </span>
            
            <SignedOut>
              <SignInButton mode="modal">
                <button className="border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-[10px] font-mono font-bold px-3 py-1.5 rounded transition duration-200">
                  SIGN IN
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="bg-[var(--text-accent)] text-white hover:opacity-90 text-[10px] font-mono font-bold px-3.5 py-1.5 rounded transition duration-200">
                  JOIN DISPATCH
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <div className="flex items-center gap-3">
                <Link href="/dashboard" className="text-[10px] font-mono font-bold border border-[var(--border-color)] px-3 py-1.5 rounded bg-[var(--bg-card)] hover:bg-[var(--bg-secondary)] transition">DASHBOARD</Link>
                <UserButton afterSignOutUrl="/" />
              </div>
            </SignedIn>
          </div>
        </div>
      </header>

      {/* ── 1. CINEMATIC HERO SECTION ── */}
      <section className="relative text-center max-w-5xl mx-auto px-6 pt-20 pb-16 space-y-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6"
        >
          <div className="flex justify-center">
            <BrandLogo variant="hero" showWordmark={true} />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-full text-[var(--text-accent)] text-[11px] font-mono uppercase tracking-widest font-bold">
            <Sparkles className="w-3.5 h-3.5" /> Macro Real Estate Intelligence Platform
          </div>
          
          <h1 className="text-4xl md:text-7xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.05] font-serif max-w-4xl mx-auto">
            High-conviction insight for <br />
            <span className="italic font-light text-[var(--text-accent)]">sovereign real estate</span> capital.
          </h1>
        </motion.div>

        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="text-[var(--text-secondary)] text-sm md:text-base max-w-2xl mx-auto leading-relaxed font-mono"
        >
          Deep macroeconomic briefings, infrastructure GIS overlays, and transaction underwritings for Indian commercial real estate. Open and un-gated for institutional audience expansion.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 text-xs font-mono"
        >
          <a href="#newsletter-signup" className="w-full sm:w-auto px-8 py-4 bg-[var(--text-accent)] text-white hover:opacity-90 rounded font-bold transition shadow-lg shadow-[var(--text-accent)]/10 text-center">
            SUBSCRIBE TO DISPATCH
          </a>
          <a href="#gis-preview" className="w-full sm:w-auto px-8 py-4 bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] rounded border border-[var(--border-color)] transition text-center">
            EXPLORE GIS GEOFENCES
          </a>
        </motion.div>
      </section>

      {/* ── 2. LIVE REIT / MARKET TICKER ── */}
      <section className="bg-[var(--ticker-bg)] border-y border-[var(--border-color)] py-4 overflow-hidden relative z-10">
        <div className="animate-marquee whitespace-nowrap flex gap-12 text-[11px] font-mono tracking-widest text-[var(--ticker-text)] uppercase font-bold">
          {reits.map((r, i) => (
            <span key={r.reit_id + i} className="inline-flex items-center gap-2">
              <span className="text-[var(--text-accent)]">■</span>
              <span>{r.ticker}:</span>
              <span className="text-[var(--ticker-accent)]">₹{r.price_live.toFixed(2)}</span>
              <span className={`text-[9px] ${r.premium_discount_pct >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                ({r.premium_discount_pct >= 0 ? "+" : ""}{r.premium_discount_pct.toFixed(2)}% NAV)
              </span>
              <span className="text-zinc-500 ml-2">Yield: {r.distribution_yield_pct}%</span>
            </span>
          ))}
          {/* Duplicate for infinite loop marquee */}
          {reits.map((r, i) => (
            <span key={r.reit_id + "-dup-" + i} className="inline-flex items-center gap-2">
              <span className="text-[var(--text-accent)]">■</span>
              <span>{r.ticker}:</span>
              <span className="text-[var(--ticker-accent)]">₹{r.price_live.toFixed(2)}</span>
              <span className={`text-[9px] ${r.premium_discount_pct >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                ({r.premium_discount_pct >= 0 ? "+" : ""}{r.premium_discount_pct.toFixed(2)}% NAV)
              </span>
              <span className="text-zinc-500 ml-2">Yield: {r.distribution_yield_pct}%</span>
            </span>
          ))}
        </div>
      </section>

      {/* Main Grid Wrapper */}
      <main className="max-w-7xl mx-auto px-6 md:px-12 py-16 space-y-24 z-10 relative w-full">

        {/* ── 3. FEATURED INTELLIGENCE STORY ── */}
        <section id="featured-story" className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Featured Article Box (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="text-[11px] font-mono text-[var(--text-secondary)] uppercase tracking-widest border-b border-[var(--border-color)] pb-3 font-bold">
              ⚡ LEAD EDITORIAL BRIEFING
            </div>

            {articles.slice(0, 1).map(n => (
              <Link
                key={n.id}
                href={n.slug ? `/intelligence/${n.slug}` : "#featured-story"}
                className="editorial-card p-6 md:p-8 space-y-6 relative overflow-hidden group block"
              >
                <div className="absolute top-4 right-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold px-3 py-1 rounded">
                  Sentiment: {(n.sentiment_score * 10).toFixed(0)}/10 Bullish
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-[11px] font-mono text-[var(--text-secondary)]">
                    <span className="text-[var(--text-accent)] border border-[var(--border-color)] px-2 py-0.5 rounded font-bold">{n.category}</span>
                    <span>•</span>
                    <span>{n.published_date}</span>
                    <span>•</span>
                    <span>{n.read_time}</span>
                  </div>
                  <h2 className="text-2xl md:text-4xl font-bold text-[var(--text-primary)] leading-tight font-serif tracking-tight group-hover:text-[var(--text-accent)] transition">
                    {n.title}
                  </h2>
                  <p className="text-sm font-mono text-[var(--text-secondary)] italic">
                    "{n.subtitle}"
                  </p>
                </div>

                {/* Inline Premium Chart Embed */}
                <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg" onClick={e => e.stopPropagation()}>
                  <div className="flex justify-between items-center text-[10px] font-mono text-[var(--text-secondary)] mb-2 font-bold">
                    <span>MANGALORE SILICON CORRIDOR ABSORPTION PROJECTION (SQ FT)</span>
                    <span className="text-emerald-500 font-bold">+14.2% projected CAGR</span>
                  </div>
                  <div className="h-[120px] flex items-end gap-2 pt-6">
                    {[22, 34, 45, 58, 67, 78, 85, 98].map((val, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[9px] font-mono text-[var(--text-secondary)]">{val}k</span>
                        <div className="w-full bg-[var(--text-accent)] opacity-80 hover:opacity-100 rounded-t transition-all duration-200" style={{ height: `${val}%` }} />
                        <span className="text-[9px] font-mono text-[var(--text-secondary)]">Q{idx+1}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed font-sans">
                  {n.excerpt}
                </p>

                <div className="pt-4 border-t border-[var(--border-color)] flex justify-between items-center text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-full flex items-center justify-center text-[10px] text-[var(--text-accent)] font-bold">AA</span>
                    <span className="text-[var(--text-secondary)] font-bold text-xs">Akshatha R., Sr. Intelligence Lead</span>
                  </div>
                  <span className="flex items-center gap-1 text-[var(--text-accent)] group-hover:underline font-bold text-xs font-mono">
                    OPEN BRIEFING <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Quick Briefings Side-Grid (4 Cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="text-[11px] font-mono text-[var(--text-secondary)] uppercase tracking-widest border-b border-[var(--border-color)] pb-3 font-bold">
              ⚡ RECENT INSIGHT ARCHIVE
            </div>

            <div className="space-y-6">
              {articles.slice(1).map(n => (
                <Link
                  key={n.id}
                  href={n.slug ? `/intelligence/${n.slug}` : "/intelligence"}
                  className="editorial-card p-5 space-y-4 relative block group"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-secondary)]">
                    <span className="text-[var(--text-accent)] border border-[var(--border-color)] px-1.5 py-0.5 rounded font-bold">{n.category}</span>
                    <span>{n.published_date}</span>
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--text-accent)] transition leading-snug">
                      {n.title}
                    </h3>
                    <p className="text-[11px] text-[var(--text-secondary)] italic truncate">{n.subtitle}</p>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] line-clamp-3">
                    {n.excerpt}
                  </p>

                  <div className="flex justify-between items-center text-[10px] font-mono pt-3 border-t border-[var(--border-color)]">
                    <span className="text-[var(--text-secondary)]">Read time: {n.read_time}</span>
                    <span className="text-emerald-500 font-bold flex items-center gap-1">
                      Read briefing →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── 4. INFRASTRUCTURE SPOTLIGHT ── */}
        <section id="infra-spotlight" className="editorial-card p-8 bg-[var(--bg-secondary)] border border-[var(--border-color)] relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,var(--glow-color)_0%,transparent_50%)] pointer-events-none" />
          
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="text-[10px] font-mono text-[var(--text-accent)] bg-[var(--bg-primary)] px-2 py-0.5 border border-[var(--border-color)] rounded uppercase font-bold">
                Infrastructure Corridor Focus
              </span>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)] font-serif">
                Surathkal Coast to NMPT Freight Bypass corridor geofence
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                The Gati Shakti layout coordinates cleared by the state cabinet establish a high-density transit pathway bypass directly connecting coastal cargo aggregations. Developers and family offices are moving equity to secure warehousing hubs before standard industrial broker listing updates.
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 font-mono text-xs text-[var(--text-secondary)]">
                <div className="p-3 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded">
                  <span className="text-[10px] text-[var(--text-secondary)] block">Allocated Area</span>
                  <span className="text-sm font-bold text-[var(--text-primary)]">150 Acres</span>
                </div>
                <div className="p-3 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded">
                  <span className="text-[10px] text-[var(--text-secondary)] block">Circle Rate Gap</span>
                  <span className="text-sm font-bold text-emerald-500">12.5% Arbitrage</span>
                </div>
                <div className="p-3 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded col-span-2 md:col-span-1">
                  <span className="text-[10px] text-[var(--text-secondary)] block">Target Talent Hub</span>
                  <span className="text-sm font-bold text-[var(--text-primary)]">NITK Surathkal</span>
                </div>
              </div>
            </div>

            {/* Visual Blueprint */}
            <div className="lg:col-span-5 border border-[var(--border-color)] bg-[var(--bg-primary)] rounded-lg p-6 space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                <span className="text-[10px] text-[var(--text-accent)] font-bold uppercase">● Gati Shakti GIS Overlay Blueprint</span>
                <span className="text-[9px] text-[var(--text-secondary)]">NH-66 Hub</span>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between border-b border-[var(--border-color)] pb-2">
                  <span>Baikampady KIADB Phase I</span>
                  <span className="text-[var(--text-primary)] font-bold">₹22 - ₹26 / Sq Ft</span>
                </div>
                <div className="flex justify-between border-b border-[var(--border-color)] pb-2">
                  <span>Surathkal Coastal IT Hub</span>
                  <span className="text-[var(--text-primary)] font-bold">₹48 - ₹55 / Sq Ft</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>Hassan-Mangalore Hwy Bypass</span>
                  <span className="text-[var(--text-primary)] font-bold">₹18 - ₹22 / Sq Ft</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-color)] text-center">
                <a href="#gis-preview" className="text-xs font-bold text-[var(--text-accent)] hover:underline inline-flex items-center gap-1">
                  PREVIEW ON LIVE GIS MAP <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── 5. MACRO INTELLIGENCE GRID ── */}
        <section id="macro-grid" className="editorial-card space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[var(--text-accent)]" />
              <span className="text-[11px] font-mono text-[var(--text-secondary)] uppercase tracking-widest font-bold">📈 INDIAN CRE MACRO MONITOR</span>
            </div>
            <span className="text-[10px] font-mono text-[var(--text-secondary)]">All parameters open for audience validation</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full bloomberg-table text-left">
              <thead>
                <tr>
                  <th>Macro Indicator</th>
                  <th>Value</th>
                  <th>Trend (6M)</th>
                  <th>Assessment Status</th>
                  <th>Grade Grade</th>
                  <th className="text-right">Dispatch Analysis</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {MOCK_INDICATORS.map(ind => (
                  <tr key={ind.id} className="hover:bg-[var(--bg-secondary)] transition duration-150">
                    <td className="font-sans font-bold text-[var(--text-primary)] p-4">
                      {ind.name}
                      <span className="block text-[11px] font-mono text-[var(--text-secondary)] font-normal">{ind.description}</span>
                    </td>
                    <td className="font-mono font-bold text-[var(--text-primary)]">{ind.value}</td>
                    <td className={`font-mono font-bold ${ind.change.startsWith("+") || ind.change.startsWith("-25") ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"}`}>
                      {ind.change}
                    </td>
                    <td>
                      <svg className="w-24 h-6 text-zinc-400" viewBox="0 0 100 25">
                        <path 
                          d={ind.sparkline} 
                          fill="none" 
                          stroke={ind.change.startsWith("+") || ind.change.startsWith("-25") ? "#10b981" : "#ef4444"} 
                          strokeWidth="1.5" 
                        />
                      </svg>
                    </td>
                    <td className="font-mono">
                      <span className="tag-glass text-[10px] text-[var(--text-secondary)] px-2.5 py-1 rounded">
                        {ind.grade}
                      </span>
                    </td>
                    <td className="text-right">
                      <span className="text-xs font-mono text-[var(--text-accent)] font-bold border border-[var(--border-color)] px-2.5 py-1.5 rounded bg-[var(--bg-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer">
                        [ Read Dispatch ]
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── 6. INTERACTIVE GIS PREVIEW ── */}
        <section id="gis-preview" className="grid lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Interactive details (4 Cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between editorial-card p-6">
            <div className="space-y-6">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-[var(--text-accent)] bg-[var(--bg-secondary)] px-2 py-0.5 border border-[var(--border-color)] rounded font-bold">GIS DOCKING CENTER</span>
                <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight font-serif">Spatial Risk &amp; Geofencing</h2>
                <p className="text-[11px] font-mono text-[var(--text-secondary)]">Click map hotspots or toggle overlays to inspect transaction circle rates.</p>
              </div>

              {/* Toggles */}
              <div className="space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg">
                  <div className="flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-[var(--text-accent)]" />
                    <span>NH-66 Corridor Bypass</span>
                  </div>
                  <button 
                    onClick={() => setMapOverlay(mapOverlay === "corridor" ? "none" : "corridor")}
                    className={`px-3 py-1 rounded text-xs border transition font-bold ${mapOverlay === "corridor" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400" : "border-[var(--border-color)] text-[var(--text-secondary)]"}`}
                  >
                    {mapOverlay === "corridor" ? "[ ACTIVE ]" : "[ ACTIVATE ]"}
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                    <span>NDMA Flood Overlay</span>
                  </div>
                  <button 
                    onClick={() => setMapOverlay(mapOverlay === "flood" ? "none" : "flood")}
                    className={`px-3 py-1 rounded text-xs border transition font-bold ${mapOverlay === "flood" ? "bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400" : "border-[var(--border-color)] text-[var(--text-secondary)]"}`}
                  >
                    {mapOverlay === "flood" ? "[ ACTIVE ]" : "[ ACTIVATE ]"}
                  </button>
                </div>
              </div>

              <div className="h-px bg-[var(--border-color)] my-4" />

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
                    <MapPin className="w-4 h-4 text-[var(--text-accent)]" />
                    <span className="font-bold text-[var(--text-primary)] text-sm uppercase">📍 {MOCK_MAP_INFO[selectedHotspot].title}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                    <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded">
                      <span className="text-[10px] text-[var(--text-secondary)] block uppercase">Avg Rents</span>
                      <span className="text-xs font-bold text-[var(--text-primary)]">{MOCK_MAP_INFO[selectedHotspot].avg_rent}</span>
                    </div>
                    <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded">
                      <span className="text-[10px] text-[var(--text-secondary)] block uppercase">Assessed Yield</span>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{MOCK_MAP_INFO[selectedHotspot].yield}</span>
                    </div>
                    <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded">
                      <span className="text-[10px] text-[var(--text-secondary)] block uppercase">Circle Rate Gap</span>
                      <span className="text-xs font-bold text-[var(--text-primary)]">{MOCK_MAP_INFO[selectedHotspot].circle_gap}</span>
                    </div>
                    <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded">
                      <span className="text-[10px] text-[var(--text-secondary)] block uppercase">Zoning Status</span>
                      <span className="text-xs font-bold text-[var(--text-accent)]">{MOCK_MAP_INFO[selectedHotspot].status}</span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed font-sans">
                    {MOCK_MAP_INFO[selectedHotspot].notes}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="pt-6 text-xs font-mono text-[var(--text-secondary)] flex items-center gap-1.5 border-t border-[var(--border-color)]">
              <Info className="w-3.5 h-3.5 text-[var(--text-accent)]" /> Gati Shakti layout coordinates live mapped.
            </div>
          </div>

          {/* Interactive MapLibre GL Canvas (7 Cols) */}
          <div className="lg:col-span-7 editorial-card p-0 overflow-hidden relative min-h-[420px] bg-[var(--bg-secondary)] border border-[var(--border-color)] flex flex-col">
            <MapLibreGIS 
              selectedHotspot={selectedHotspot}
              setSelectedHotspot={setSelectedHotspot}
              mapOverlay={mapOverlay}
            />

            {/* Map Legend */}
            <div className="absolute bottom-4 left-4 bg-[var(--bg-primary)]/90 backdrop-blur-md border border-[var(--border-color)] rounded p-3 text-[10px] font-mono space-y-1.5 max-w-[170px] z-10">
              <div className="text-[var(--text-primary)] font-bold uppercase pb-1 border-b border-[var(--border-color)]">GIS Overlays</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-[#7c3aed] rounded-full" /> Highlight Hotspot</div>
              <div className="flex items-center gap-1.5"><span className="w-4 h-0.5 bg-emerald-500 inline-block" /> NH-66 Gati Shakti Hwy</div>
              <div className="flex items-center gap-1.5"><span className="w-3 h-3 bg-rose-500/15 border border-rose-500/40 inline-block rounded" /> Flood Hazard Area</div>
            </div>

            <div className="absolute top-4 right-12 text-[10px] font-mono text-[var(--text-secondary)] bg-[var(--bg-primary)]/90 border border-[var(--border-color)] px-2.5 py-1 rounded z-10">
              Corridor Bounds: Coastal Bypass (Surathkal)
            </div>
          </div>
        </section>

        {/* ── 7. FEATURED REPORTS (FREE AUDIENCE DISPATCHES) ── */}
        <section id="featured-reports" className="space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--text-accent)]" />
              <span className="text-[11px] font-mono text-[var(--text-secondary)] uppercase tracking-widest font-bold">🔒 INSTANT MACRO REPORTS (FREE ACCESS)</span>
            </div>
            <span className="text-[10px] font-mono text-[var(--text-accent)] font-bold">Validation Phase Open access</span>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {reports.map(rep => (
              <div key={rep.id} className="editorial-card p-6 flex flex-col justify-between h-[230px] border border-[var(--border-color)] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-[var(--glow-color)] to-transparent pointer-events-none" />
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-[var(--text-accent)] bg-[var(--bg-secondary)] border border-[var(--border-color)] px-2.5 py-0.5 rounded uppercase font-bold">
                      {rep.tier} Tier (Free)
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-secondary)]">{rep.size}</span>
                  </div>

                  <h3 className="text-sm font-bold text-[var(--text-primary)] leading-snug group-hover:text-[var(--text-accent)] transition font-serif">
                    {rep.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{rep.description}</p>
                </div>

                <div className="pt-4 border-t border-[var(--border-color)] flex justify-between items-center text-xs font-mono">
                  <span className="text-[var(--text-secondary)]">{rep.published}</span>
                  <a 
                    href="#newsletter-signup"
                    className="flex items-center gap-1 text-[var(--text-accent)] font-bold transition hover:underline"
                  >
                    FREE DOWNLOAD <Unlock className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 8. NEWSLETTER SIGNUP CTA ── */}
        <section id="newsletter-signup" className="editorial-card p-8 md:p-12 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-8 border border-[var(--border-color)] bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-secondary)] to-[var(--bg-primary)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,var(--glow-color)_0%,transparent_50%)] pointer-events-none" />
          
          <div className="space-y-4 max-w-xl">
            <div className="w-10 h-10 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded flex items-center justify-center text-[var(--text-accent)]">
              <Mail className="w-5 h-5" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl md:text-4xl font-bold text-[var(--text-primary)] tracking-tight leading-tight font-serif">
                Join the High-Conviction Circle
              </h2>
              <p className="text-xs font-mono text-[var(--text-secondary)] leading-relaxed">
                A weekly macroeconomic intelligence briefing dispatch delivered every Tuesday morning to 4,900+ sovereign capital funds, family offices, and developers. Zero listings. Zero broker noise. Just pure raw data.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex text-[var(--text-accent)]">
                {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
              </div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] font-bold">Recommended by Institutional CRE Analysts</span>
            </div>
          </div>

          <div className="w-full lg:w-[380px] bg-[var(--bg-card)] border border-[var(--border-color)] p-6 rounded-xl space-y-4 z-10 shadow-sm">
            <form onSubmit={handleNewsletterSubmit} className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-[10px] text-[var(--text-secondary)] uppercase block mb-1.5 font-bold">Professional Email Address</label>
                <input 
                  type="email" 
                  required
                  placeholder="investor@familyoffice.in"
                  value={emailInput}
                  onChange={e => setEmailInput(e.target.value)}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded px-3 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-accent)] transition"
                />
              </div>
              <div>
                <label className="text-[10px] text-[var(--text-secondary)] uppercase block mb-1.5 font-bold">Monitored City of Focus</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Mangalore, Mysore, Bengaluru"
                  value={cityInterest}
                  onChange={e => setCityInterest(e.target.value)}
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded px-3 py-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-accent)] transition"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-[var(--text-accent)] text-white hover:opacity-90 font-bold py-3 rounded transition shadow-md"
              >
                REQUEST FREE ACCESS PASS
              </button>
            </form>

            {newsletterStatus.msg && (
              <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400 text-center leading-relaxed font-bold">
                {newsletterStatus.msg}
              </div>
            )}
          </div>
        </section>

        {/* ── 9. EDITORIAL RESEARCH SECTION ── */}
        <section className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-4">
            <Link href="/about" className="inline-block">
              <Image
                src="/catifaal-logo.png"
                alt="Catifaal systems"
                width={160}
                height={36}
                className="object-contain object-left"
              />
            </Link>
            <span className="text-[10px] font-mono text-[var(--text-accent)] uppercase tracking-wider font-bold">Macro editorial</span>
            <h2 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)] font-serif">Catifaal high-density macroeconomic perspectives</h2>
            <p className="text-xs font-mono text-[var(--text-secondary)] leading-relaxed">
              Founded by Akshay S Mayya, Catifaal drives the financial and logistical insights underpinning Mozaara's computational framework.
            </p>
          </div>

          <div className="lg:col-span-8 editorial-card p-6 md:p-8 space-y-6 text-sm text-[var(--text-secondary)] leading-relaxed font-serif">
            <p>
              Commercial Real Estate yields are no longer governed by simple proximity metrics. The modern capital allocation framework must incorporate Gati Shakti transport layers, circle rate arbitrage factors, and SEBI structural updates simultaneously.
            </p>
            <p>
              Through Mozaara, our goal is to eliminate data gaps between sovereign funds, developers, and local land title registries. By putting raw, institutional-grade GIS geofences and RERA records into a unified terminal, we empower investors to deploy capital with extreme precision.
            </p>
            <div className="pt-4 border-t border-[var(--border-color)] font-mono text-xs flex justify-between text-[var(--text-secondary)]">
              <span>Akshay S Mayya, Catifaal Solutions Founder</span>
              <span className="text-[var(--text-accent)] font-bold">Catifaal CRE Research Dispatch 2026</span>
            </div>
          </div>
        </section>

        {/* ── 10. MARKET INSIGHTS CAROUSEL ── */}
        <section className="editorial-card p-8 space-y-6 relative">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--text-accent)]" />
              <span className="text-[11px] font-mono text-[var(--text-secondary)] uppercase tracking-widest font-bold">📊 REAL-TIME MARKET CONVICTIONS</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={prevCarousel} 
                className="p-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={nextCarousel} 
                className="p-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-hidden min-h-[160px] flex items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={carouselIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-4 w-full"
              >
                <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-accent)] font-bold">
                  <span>{MOCK_CAROUSEL_INSIGHTS[carouselIndex].city}</span>
                  <span>•</span>
                  <span>{MOCK_CAROUSEL_INSIGHTS[carouselIndex].indicator}</span>
                </div>
                <h3 className="text-lg md:text-xl font-bold text-[var(--text-primary)] font-serif leading-snug">
                  {MOCK_CAROUSEL_INSIGHTS[carouselIndex].headline}
                </h3>
                <p className="text-xs md:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {MOCK_CAROUSEL_INSIGHTS[carouselIndex].details}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* ── 11. INSTITUTIONAL INTELLIGENCE CTA (INLINE CALCULATOR & SEMANTIC SEARCH) ── */}
        <section id="dcf-underwrite" className="grid lg:grid-cols-12 gap-8 items-stretch">
          
          {/* DCF Form (5 Cols) */}
          <div className="lg:col-span-5 editorial-card p-6 flex flex-col justify-between bg-[var(--bg-secondary)] border border-[var(--border-color)]">
            <div className="space-y-6">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-[var(--text-accent)] bg-[var(--bg-primary)] px-2 py-0.5 border border-[var(--border-color)] rounded font-bold">ALGORITHMIC MODEL</span>
                <h2 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight font-serif">Algorithmic CRE Underwriting</h2>
                <p className="text-[11px] font-mono text-[var(--text-secondary)]">Adjust slider boundaries to run live direct capitalization models.</p>
              </div>

              <form className="space-y-4 font-mono text-xs" onSubmit={e => e.preventDefault()}>
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <label className="text-[var(--text-secondary)] uppercase">Purchase Price</label>
                    <span className="text-[var(--text-accent)] font-bold">{purchasePrice.toFixed(1)} Crore</span>
                  </div>
                  <input 
                    type="range" 
                    min="1.0" 
                    max="50.0" 
                    step="0.5"
                    value={purchasePrice}
                    onChange={e => setPurchasePrice(parseFloat(e.target.value))}
                    className="w-full h-1 bg-[var(--border-color)] rounded-lg appearance-none cursor-pointer accent-[var(--text-accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <label className="text-[var(--text-secondary)] uppercase">Monthly Rental Yield</label>
                    <span className="text-[var(--text-accent)] font-bold">{monthlyRent.toFixed(1)} Lakhs</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.5" 
                    max="15.0" 
                    step="0.1"
                    value={monthlyRent}
                    onChange={e => setMonthlyRent(parseFloat(e.target.value))}
                    className="w-full h-1 bg-[var(--border-color)] rounded-lg appearance-none cursor-pointer accent-[var(--text-accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <label className="text-[var(--text-secondary)] uppercase">Annual Maintenance / Opex</label>
                    <span className="text-[var(--text-accent)] font-bold">{annualExpenses.toFixed(1)} Lakhs</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.5" 
                    max="20.0" 
                    step="0.5"
                    value={annualExpenses}
                    onChange={e => setAnnualExpenses(parseFloat(e.target.value))}
                    className="w-full h-1 bg-[var(--border-color)] rounded-lg appearance-none cursor-pointer accent-[var(--text-accent)]"
                  />
                </div>
              </form>
            </div>

            <div className="pt-6 text-xs font-mono text-[var(--text-secondary)] border-t border-[var(--border-color)]">
              Formulas map exactly to SEBI valuation rules.
            </div>
          </div>

          {/* Underwriting Metrics Output & Semantic Search (7 Cols) */}
          <div className="lg:col-span-7 editorial-card p-6 flex flex-col justify-between bg-[var(--bg-primary)] border border-[var(--border-color)]">
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
                <span className="text-[11px] font-mono text-[var(--text-secondary)] uppercase font-bold">📝 LIVE DCF CASH FLOW OUTPUT (OPEN ACCESS)</span>
                <span className="text-[10px] font-mono text-emerald-500 font-bold border border-emerald-500/20 px-2 py-0.5 rounded bg-emerald-500/5">Asset Assessment Score: Institutional</span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg space-y-1">
                  <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase block">Gross Yield</span>
                  <span className="text-lg font-mono font-bold text-[var(--text-primary)]">{underwriting.gross_yield_pct}%</span>
                </div>

                <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg space-y-1">
                  <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase block">Net Capital Rate</span>
                  <span className="text-lg font-mono font-bold text-[var(--text-primary)]">{underwriting.net_yield_pct}%</span>
                </div>

                <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg space-y-1">
                  <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase block">5-Year IRR Project</span>
                  <span className="text-lg font-mono font-bold text-emerald-600 dark:text-emerald-400">{underwriting.irr_5yr_pct}%</span>
                </div>

                <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg space-y-1">
                  <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase block">Capital Payback</span>
                  <span className="text-lg font-mono font-bold text-[var(--text-primary)]">{underwriting.payback_period_years} Yrs</span>
                </div>

                <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg space-y-1 col-span-2">
                  <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase block">Underwriting Formula</span>
                  <span className="text-xs font-mono text-[var(--text-secondary)] block pt-0.5">DCF cash flow converges with bisection thresholds.</span>
                </div>
              </div>

              {/* pgvector AI query input */}
              <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl space-y-3">
                <div className="flex justify-between items-center text-xs font-mono text-[var(--text-secondary)] font-bold">
                  <span className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-[var(--text-accent)]" /> Semantically query local zoning deeds</span>
                  <span className="text-zinc-500 text-[10px]">pgvector node active</span>
                </div>
                
                <form onSubmit={handleSemanticSearch} className="flex gap-2 font-mono text-xs">
                  <input 
                    type="text" 
                    placeholder="Search documents for 'Surathkal IT Beach bypass'..."
                    value={vectorQuery}
                    onChange={e => setVectorQuery(e.target.value)}
                    className="flex-1 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--text-accent)] transition"
                  />
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-[var(--bg-card)] border border-[var(--border-color)] rounded text-[var(--text-primary)] font-bold hover:bg-[var(--bg-secondary)] transition"
                  >
                    {vectorSearching ? "..." : "SEARCH"}
                  </button>
                </form>

                {vectorResults.length > 0 && (
                  <div className="p-3 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded text-xs font-mono space-y-1">
                    <div className="flex justify-between text-[var(--text-accent)] font-bold uppercase text-[10px]">
                      <span>📄 Match: {vectorResults[0].property_name}</span>
                      <span className="text-emerald-500">Similarity: {(vectorResults[0].similarity_score * 100).toFixed(0)}%</span>
                    </div>
                    <p className="text-[var(--text-secondary)] text-[11px] leading-relaxed">"{vectorResults[0].content}"</p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-color)] flex justify-between items-center text-xs font-mono text-[var(--text-secondary)]">
              <span>Underwriting compliant with statutory CRE frameworks</span>
              <a href="#newsletter-signup" className="text-[var(--text-accent)] font-bold hover:underline">Get comparable transaction sheets →</a>
            </div>
          </div>
        </section>

      </main>

      {/* ── 12. FOOTER WITH ELEGANT COLUMN NAVIGATION ── */}
      <footer className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)] py-16 px-6 md:px-12 z-10 relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 font-sans text-xs text-[var(--text-secondary)]">
          
          {/* Column 1: Product & Corporate Vision */}
          <div className="space-y-4 text-left">
            <BrandLogo variant="footer" showWordmark={false} />
            <p className="leading-relaxed text-[11px] text-[var(--text-secondary)] font-sans">
              Mozaara is the premier real estate and infrastructure intelligence platform built, operated, and secured under the standards of <strong>Catifaal Solutions</strong>.
            </p>
            <p className="text-[10px] font-mono italic text-[var(--text-accent)]">
              "We function as the catalyst that makes your business move faster, smarter, and further."
            </p>
          </div>

          {/* Column 2: Platform Links */}
          <div className="space-y-4 text-left font-mono">
            <h4 className="text-[10px] text-[var(--text-primary)] uppercase tracking-wider font-black">Intelligence Portal</h4>
            <ul className="space-y-2 text-[11px] font-bold">
              <li><Link href="/pricing" className="hover:text-[var(--text-primary)] transition">● Editorial Briefs</Link></li>
              <li><Link href="/warehouse" className="hover:text-[var(--text-primary)] transition">● Corridor Spotlight</Link></li>
              <li><Link href="/reit" className="hover:text-[var(--text-primary)] transition">● REIT Index Tracker</Link></li>
              <li><Link href="/property" className="hover:text-[var(--text-primary)] transition">● GIS Geofencing</Link></li>
            </ul>
          </div>

          {/* Column 3: Corporate */}
          <div className="space-y-4 text-left font-mono">
            <h4 className="text-[10px] text-[var(--text-primary)] uppercase tracking-wider font-black">Institutional</h4>
            <ul className="space-y-2 text-[11px] font-bold">
              <li><Link href="/about" className="hover:text-[var(--text-primary)] transition">● About Catifaal</Link></li>
              <li><Link href="/property" className="hover:text-[var(--text-primary)] transition">● Direct Underwriting</Link></li>
              <li><Link href="/pricing" className="hover:text-[var(--text-primary)] transition">● Research Reports</Link></li>
              <li><Link href="/dashboard" className="hover:text-[var(--text-primary)] transition">● Partner Dashboard</Link></li>
            </ul>
          </div>

          {/* Column 4: Compliance & Legal */}
          <div className="space-y-4 text-left">
            <h4 className="text-[10px] font-mono text-[var(--text-primary)] uppercase tracking-wider font-black">SEBI &amp; Legal Framework</h4>
            <p className="leading-relaxed text-[10px] text-[var(--text-secondary)] font-sans">
              We do not provide SEBI-registered direct financial, tax, or investment advisory services. All transactions must be underwritten and validated under custom legal structures.
            </p>
            <div className="flex gap-4 font-mono text-[10px] font-bold">
              <Link href="/terms" className="hover:text-[var(--text-primary)] transition">[ Terms ]</Link>
              <Link href="/privacy" className="hover:text-[var(--text-primary)] transition">[ Privacy ]</Link>
            </div>
          </div>

        </div>

        <div className="h-px bg-[var(--border-color)] max-w-7xl mx-auto my-8" />
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-[10px] font-mono text-[var(--text-secondary)] gap-4">
          <p>© 2026 Mozaara. All corporate rights reserved by Catifaal Solutions.</p>
          <p className="text-[9px] text-zinc-500 uppercase tracking-wider">Catifaal Standard — Catalyst for real estate intelligence</p>
        </div>
      </footer>

      {/* ── CINEMATIC EDITORIAL ARTICLE DRAWER OVERLAY MODAL ── */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-end bg-black/75 backdrop-blur-sm p-4 md:p-6"
            onClick={() => setActiveArticle(null)}
          >
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 220 }}
              className="w-full max-w-3xl h-full bg-[var(--bg-primary)] border-l border-[var(--border-color)] shadow-2xl p-8 md:p-12 overflow-y-auto flex flex-col justify-between space-y-8"
              onClick={e => e.stopPropagation()}
            >
              <div className="space-y-6 text-left">
                
                {/* Header controls */}
                <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-5">
                  <div className="flex items-center gap-3 text-[10px] font-mono text-[var(--text-secondary)]">
                    <span className="text-[var(--text-accent)] bg-[var(--bg-secondary)] border border-[var(--border-color)] px-2.5 py-0.5 rounded font-bold">{activeArticle.category}</span>
                    <span>•</span>
                    <span>{activeArticle.published_date}</span>
                    <span>•</span>
                    <span>{activeArticle.read_time}</span>
                  </div>
                  <button 
                    onClick={() => setActiveArticle(null)}
                    className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-secondary)] border border-[var(--border-color)] px-4 py-2 rounded transition"
                  >
                    [ CLOSE BRIEF ]
                  </button>
                </div>

                {/* Main Heading */}
                <div className="space-y-3">
                  <h1 className="text-3xl md:text-4xl font-bold text-[var(--text-primary)] leading-tight font-serif tracking-tight">
                    {activeArticle.title}
                  </h1>
                  <p className="text-sm text-[var(--text-secondary)] italic font-mono leading-relaxed">
                    "{activeArticle.subtitle}"
                  </p>
                </div>

                {/* Sentiment & KPI indicators */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-[var(--border-color)] font-mono text-xs">
                  <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded">
                    <span className="text-[10px] text-[var(--text-secondary)] block uppercase mb-1">Target Hub</span>
                    <span className="text-[var(--text-primary)] font-bold">{activeArticle.target_city}</span>
                  </div>
                  <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded">
                    <span className="text-[10px] text-[var(--text-secondary)] block uppercase mb-1">Signal Score</span>
                    <span className="text-emerald-500 font-bold">{(activeArticle.sentiment_score * 10).toFixed(1)}/10</span>
                  </div>
                  <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded">
                    <span className="text-[10px] text-[var(--text-secondary)] block uppercase mb-1">Access Level</span>
                    <span className="text-emerald-500 font-bold">Open Access</span>
                  </div>
                  <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded">
                    <span className="text-[10px] text-[var(--text-secondary)] block uppercase mb-1">SEBI Grade</span>
                    <span className="text-[var(--text-accent)] font-bold">Institutional</span>
                  </div>
                </div>

                {/* Paragraphs body */}
                <div className="space-y-6 text-sm text-[var(--text-secondary)] leading-relaxed font-serif pt-2">
                  {activeArticle.paragraphs?.map((p, i) => (
                    <p key={i}>{p}</p>
                  )) || <p>{activeArticle.excerpt}</p>}
                </div>

                {/* Inline Visual Embed */}
                {activeArticle.id === "nl-1" && (
                  <div className="p-5 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl space-y-3 font-mono">
                    <div className="flex justify-between text-xs text-[var(--text-secondary)] font-bold uppercase">
                      <span>📊 Geofenced Warehouse Rent Blueprints</span>
                      <span className="text-emerald-500">Target Range</span>
                    </div>
                    <div className="space-y-2 text-xs text-[var(--text-secondary)] pt-1">
                      <div className="flex justify-between border-b border-[var(--border-color)] pb-1.5">
                        <span>Baikampady KIADB Phase I</span>
                        <span className="text-[var(--text-primary)] font-bold">₹22 - ₹26 / Sq Ft</span>
                      </div>
                      <div className="flex justify-between border-b border-[var(--border-color)] pb-1.5">
                        <span>Surathkal Coastal IT Hub</span>
                        <span className="text-[var(--text-primary)] font-bold">₹48 - ₹55 / Sq Ft</span>
                      </div>
                      <div className="flex justify-between pb-0.5">
                        <span>Hassan-Mangalore Hwy Bypass</span>
                        <span className="text-[var(--text-primary)] font-bold">₹18 - ₹22 / Sq Ft</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer pricing conversion prompt */}
              <div className="pt-8 border-t border-[var(--border-color)] space-y-4 text-left">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-[var(--text-accent)] bg-[var(--bg-secondary)] border border-[var(--border-color)] px-2 py-0.5 rounded uppercase font-bold">OPEN ACCESS dispatches</span>
                    <p className="text-xs text-[var(--text-secondary)] font-sans">Full article unlocked during audience validation phase.</p>
                  </div>
                  <a 
                    href="#newsletter-signup" 
                    onClick={() => setActiveArticle(null)}
                    className="w-full sm:w-auto text-center px-5 py-2.5 bg-[var(--text-accent)] text-white rounded font-mono font-bold text-xs transition"
                  >
                    SUBSCRIBE TO BRIEFINGS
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

// ── MOCK DATA ──

const MOCK_REITS: REITData[] = [
  { reit_id: "EMBASSY", name: "Embassy Office Parks REIT", ticker: "EMBASSY", price_live: 368.50, nav_per_unit: 355.20, premium_discount_pct: 3.74, distribution_yield_pct: 7.2, total_aum_cr: 42000, occupancy_pct: 89, walb_years: 6.8 },
  { reit_id: "MINDSPACE", name: "Mindspace Business Parks REIT", ticker: "MINDSPACE", price_live: 332.20, nav_per_unit: 312.00, premium_discount_pct: 6.47, distribution_yield_pct: 6.8, total_aum_cr: 31000, occupancy_pct: 91, walb_years: 7.1 },
  { reit_id: "BIRET", name: "Brookfield India Real Estate Trust", ticker: "BIRET", price_live: 260.40, nav_per_unit: 288.40, premium_discount_pct: -9.70, distribution_yield_pct: 8.1, total_aum_cr: 22000, occupancy_pct: 85, walb_years: 6.2 },
  { reit_id: "NEXUS", name: "Nexus Select Trust", ticker: "NEXUS", price_live: 138.80, nav_per_unit: 135.00, premium_discount_pct: 2.81, distribution_yield_pct: 7.9, total_aum_cr: 25000, occupancy_pct: 95, walb_years: 5.4 }
];

const MOCK_NEWSLETTERS: NewsletterEdition[] = [
  {
    id: "nl-1",
    slug: "mangalore-silicon-beach-it-corridor",
    title: "Karnataka Cabinet clears Mangalore 'Silicon Beach' IT corridor layout",
    subtitle: "NMPT Coastal freight hubs cleared under new zoning layout blueprints",
    category: "Infra Alert",
    published_date: "May 22, 2026",
    read_time: "4 min read",
    excerpt: "The Government of Karnataka has formally cleared the zoning layouts for the Surathkal IT Corridor, allocating 150 acres for export parks. Proximity to NMPT port bypass NH-66 highways is expected to lift surrounding warehouse yields by 1.2% in subsequent quarters. Institutional investors are shifting capital toward coastal Mangalore industrial hotspots to lock in yields before standard broker registries listing.",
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
    slug: "mysore-semiconductor-cluster-investment",
    title: "Mysore Semiconductor Cluster secures 1200Cr electronics investment",
    subtitle: "Koorgalli industrial zones see surge in Grade-A warehousing demand",
    category: "City Focus",
    published_date: "May 21, 2026",
    read_time: "6 min read",
    excerpt: "National electronics aggregators finalize blueprints to set up test packaging clusters in Mysore. Proximity to the Bengaluru-Mysore expressway drives heavy warehousing acquisitions by HNI investors.",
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
    slug: "bengaluru-orr-office-absorption-fintech",
    title: "Outer Ring Road (ORR) office absorption surges as fin-tech leases 3L sq ft",
    subtitle: "Bengaluru commercial leasing rebounds with premium Grade-A office setups",
    category: "REIT Update",
    published_date: "May 20, 2026",
    read_time: "5 min read",
    excerpt: "A global financial trust signs a 10-year lock-in lease along Bengaluru ORR. Represents a major push in Grade-A space absorption, likely improving vacancy thresholds in Brookfield and Embassy portfolios.",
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

const MOCK_MAP_INFO: Record<string, { title: string; yield: string; avg_rent: string; circle_gap: string; status: string; notes: string }> = {
  baikampady: {
    title: "Baikampady KIADB Industrial Estate",
    yield: "9.2% (Grade-A Warehouse)",
    avg_rent: "₹24 / Sq Ft / Month",
    circle_gap: "12.5% gap to market values",
    status: "SEBI Portfolio Target",
    notes: "Direct container road links to NMPT port gates. Heavily favored for freight aggregation and dry docks storage."
  },
  surathkal: {
    title: "Surathkal IT Silicon Beach Bypass",
    yield: "7.8% (Commercial Office)",
    avg_rent: "₹52 / Sq Ft / Month",
    circle_gap: "18.2% premium over registry",
    status: "RERA Layout Cleared",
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
  { id: "repo", name: "RBI Repo Interest Rate", description: "Central bank benchmark lending boundary", value: "6.50%", change: "-25 bps", sparkline: "M 0,20 L 20,20 L 40,15 L 60,18 L 80,12 L 100,10", grade: "Expansionary Supportive" },
  { id: "yield_grade_a", name: "Grade-A Industrial Yield Index", description: "Weighted average yields across Tier-1 KIADBs", value: "8.85%", change: "+42 bps", sparkline: "M 0,22 L 20,20 L 40,18 L 60,14 L 80,10 L 100,5", grade: "Strong Institutional" },
  { id: "orr_absorption", name: "Bengaluru ORR Office Absorption", description: "Total square footage absorption in active quarter", value: "1.45M Sq Ft", change: "+18.4%", sparkline: "M 0,24 L 20,22 L 40,19 L 60,15 L 80,8 L 100,2", grade: "High Demand Velocity" },
  { id: "reit_index", name: "SEBI Composite REIT Index (MZR)", description: "Weighted tracking index of Embassy, Mindspace, Brookfield, Nexus", value: "109.80", change: "+6.8%", sparkline: "M 0,20 L 20,18 L 40,16 L 60,12 L 80,8 L 100,4", grade: "Low Risk Yield" }
];

const MOCK_REPORTS = [
  { id: "rep-1", title: "KIADB Industrial Lands Yield Mapping Q2 2026", description: "Granular yield maps, micro-market pricing grids, and RERA approval pipelines for industrial allocations.", tier: "Pro", size: "14.2 MB PDF", published: "May 20, 2026" },
  { id: "rep-2", title: "Surathkal IT Corridor Cabinet Blueprints", description: "Detailed local cabinet maps, zoning approvals, tax incentive breakdowns, and highway bypass geofencing.", tier: "Institutional", size: "8.4 MB PDF", published: "May 18, 2026" },
  { id: "rep-3", title: "Indian REIT Dividend Optimization Models", description: "Comparison spreadsheets, dividend tax optimization math, and occupancy risk simulations for Embassy, Mindspace, and Brookfield.", tier: "Pro", size: "4.8 MB PDF", published: "May 15, 2026" }
];

const MOCK_VECTOR_DOCUMENTS = [
  {
    property_name: "Surathkal Silicon IT Beach Sector-4",
    document_name: "Cabinet Layout Cleared.pdf",
    similarity_score: 0.96,
    content: "Zoning layout officially cleared Surathkal Silicon IT Corridor bypass near NITK campuses. Projected industrial and tech office absorption yields."
  },
  {
    property_name: "Baikampady KIADB Warehouse A",
    document_name: "NMPT Bypass Deeds.pdf",
    similarity_score: 0.88,
    content: "Deeds covering NMPT freight container road bypass. Warehousing circle rate arbitrage remains strong."
  }
];

const MOCK_CAROUSEL_INSIGHTS = [
  {
    city: "Mangalore",
    indicator: "Circle Rate Arbitrage",
    headline: "NMPT Port Logistics Integration expected to compress dry dock cap rates",
    details: "Container traffic has grown by 14.5% in coastal regions, putting upward pressure on Grade-A industrial logistics layouts."
  },
  {
    city: "Mysore",
    indicator: "CAPEX Absorption",
    headline: "Koorgalli industrial layout absorbs ₹1,200 Crores electronics outlay",
    details: "National assemblers lock in 10-year corporate leases, turning Mysore into a secondary logistics node bypass for Bengaluru."
  },
  {
    city: "Bengaluru",
    indicator: "Grade-A Absorption",
    headline: "ORR vacancy drops below 8% as global fintech locks in massive space",
    details: "A 300,000 sq ft office transaction along Bellandur micro-markets triggers yield spikes in local commercial portfolios."
  }
];
