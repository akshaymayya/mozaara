"use client";

import React, { useState, useEffect } from "react";
import { Search, Building, MapPin, ShieldCheck, ArrowUpRight, Filter, DollarSign } from "lucide-react";

interface PropertyCard {
  property_id: string;
  name: string;
  slug: string;
  address: string;
  city: string;
  micro_market: string;
  type: string;
  grade: string;
  gross_yield_pct: number;
  net_yield_pct: number;
  market_value_cr: number;
}

export default function PropertySearch() {
  const [properties, setProperties] = useState<PropertyCard[]>(MOCK_PROPERTIES);
  const [searchQuery, setSearchQuery] = useState("");
  const [cityFilter, setCityFilter] = useState("all");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const apiBase = "http://localhost:8000/api/v1";

  // Dynamic search handler
  const triggerSearch = async () => {
    setLoading(true);
    try {
      const url = new URL(`${apiBase}/public/search`);
      if (searchQuery) url.searchParams.append("q", searchQuery);
      if (cityFilter !== "all") url.searchParams.append("city", cityFilter);
      if (gradeFilter !== "all") url.searchParams.append("grade", gradeFilter);
      if (typeFilter !== "all") url.searchParams.append("type", typeFilter);
      
      const res = await fetch(url.toString());
      if (res.ok) {
        const data = await res.json();
        setProperties(data);
      } else {
        setProperties(getFilteredMockData());
      }
    } catch (err) {
      setProperties(getFilteredMockData());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    triggerSearch();
  }, [cityFilter, gradeFilter, typeFilter]);

  const getFilteredMockData = (): PropertyCard[] => {
    return MOCK_PROPERTIES.filter(p => {
      if (cityFilter !== "all" && p.city !== cityFilter) return false;
      if (gradeFilter !== "all" && p.grade !== gradeFilter) return false;
      if (typeFilter !== "all" && p.type !== typeFilter) return false;
      if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0c0d12] text-gray-100 min-h-screen">
      
      {/* ── SUBNAVBAR ── */}
      <div className="border-b border-zinc-800 bg-[#0c0d12]/90 backdrop-blur px-6 py-3 text-xs font-mono text-zinc-400">
        <div className="max-w-7xl mx-auto flex items-center gap-6">
          <a href="/" className="hover:text-white transition">← Return Dashboard</a>
          <span className="text-zinc-700">|</span>
          <span className="text-violet-400">COMMAND: PROPERTY SEARCH INDEX</span>
        </div>
      </div>

      {/* ── SEARCH PANEL ── */}
      <section className="border-b border-zinc-800 bg-[#0e1015] py-12 px-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <h1 className="text-2xl font-mono font-extrabold tracking-tight">
            💼 COMMERCIAL PROPERTY DATABASE
          </h1>
          
          <form onSubmit={e => { e.preventDefault(); triggerSearch(); }} className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Enter surveyor surveyors survey-numbers, circle rates, address or micro-market..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#12141a] border border-zinc-800 rounded-xl pl-11 pr-4 py-3 text-xs font-mono text-white focus:outline-none focus:border-violet-500"
              />
            </div>
            <button 
              type="submit"
              className="bg-violet-600 hover:bg-violet-700 text-white text-xs font-mono font-bold px-8 rounded-xl shadow-md transition"
            >
              QUERY INDEX
            </button>
          </form>

          {/* FACET FILTER WRAPPERS */}
          <div className="flex flex-wrap items-center gap-4 pt-2 font-mono text-xs text-zinc-400">
            <span className="flex items-center gap-2 text-[10px] uppercase text-zinc-500 font-bold">
              <Filter className="w-3.5 h-3.5" /> Facets:
            </span>

            {/* City Facet */}
            <select 
              value={cityFilter}
              onChange={e => setCityFilter(e.target.value)}
              className="bg-[#12141a] border border-zinc-800 rounded-lg px-3 py-1.5 focus:outline-none text-zinc-300"
            >
              <option value="all">All Cities</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Mangalore">Mangalore</option>
              <option value="Mysore">Mysore</option>
            </select>

            {/* Grade Facet */}
            <select 
              value={gradeFilter}
              onChange={e => setGradeFilter(e.target.value)}
              className="bg-[#12141a] border border-zinc-800 rounded-lg px-3 py-1.5 focus:outline-none text-zinc-300"
            >
              <option value="all">All Grades</option>
              <option value="A+">Grade A+</option>
              <option value="A">Grade A</option>
              <option value="B+">Grade B+</option>
            </select>

            {/* Type Facet */}
            <select 
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="bg-[#12141a] border border-zinc-800 rounded-lg px-3 py-1.5 focus:outline-none text-zinc-300"
            >
              <option value="all">All Types</option>
              <option value="Office">Office Spaces</option>
              <option value="Industrial/Warehouse">Logistics/Warehouse</option>
            </select>
          </div>
        </div>
      </section>

      {/* ── SEARCH RESULTS GRID ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12">
        {loading ? (
          <div className="text-center py-20 font-mono text-zinc-500">
            [QUERYING THE SECURE INDEX DATABASE...]
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-zinc-800 rounded-xl font-mono text-zinc-500">
            [0 RECORDS FOUND MATCHING ACTIVE FILTER CRITERIA]
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map(p => (
              <div key={p.property_id} className="terminal-card flex flex-col justify-between space-y-6">
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="bg-zinc-800/80 border border-zinc-700 text-zinc-300 font-mono text-[9px] px-2 py-0.5 rounded">
                      {p.type} | Grade {p.grade}
                    </span>
                    <span className="text-[10px] text-zinc-500 font-mono">{p.property_id}</span>
                  </div>

                  <h3 className="text-md font-mono font-bold text-white tracking-tight flex justify-between items-start">
                    {p.name}
                    <a href={`/property/${p.property_id}`} className="text-zinc-500 hover:text-violet-400 transition">
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </h3>

                  <div className="flex items-center gap-1.5 text-zinc-400 font-mono text-xs">
                    <MapPin className="w-3.5 h-3.5 text-violet-400" />
                    {p.micro_market}, {p.city}
                  </div>

                  <p className="text-[11px] font-mono text-zinc-500 leading-relaxed">
                    {p.address}
                  </p>
                </div>

                {/* Dense Bloomberg metrics panel */}
                <div className="p-3 bg-[#12141a]/60 border border-zinc-800 rounded-lg grid grid-cols-3 gap-2 text-center font-mono text-xs">
                  <div>
                    <div className="text-[8px] text-zinc-500">VALUATION</div>
                    <div className="font-extrabold text-violet-300">₹{p.market_value_cr} Cr</div>
                  </div>
                  <div>
                    <div className="text-[8px] text-zinc-500">GROSS YIELD</div>
                    <div className="font-extrabold text-emerald-400">{p.gross_yield_pct}%</div>
                  </div>
                  <div>
                    <div className="text-[8px] text-zinc-500">NET YIELD</div>
                    <div className="font-extrabold text-emerald-400">{p.net_yield_pct}%</div>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-900 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                  <span className="flex items-center gap-1 text-emerald-400 bg-emerald-950/20 px-2 py-0.5 rounded">
                    <ShieldCheck className="w-3.5 h-3.5" /> Title Clear
                  </span>
                  <span>Escalation: 15% / 3 Yrs</span>
                </div>

              </div>
            ))}
          </div>
        )}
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

// Complete Mock properties representing high-density South India micro-markets
const MOCK_PROPERTIES: PropertyCard[] = [
  {
    property_id: "MNG-IND-001",
    name: "Baikampady Industrial Estate Unit 14",
    slug: "baikampady-industrial-estate-unit-14",
    address: "Plot 14, Baikampady IE, Mangalore, KA 575011",
    city: "Mangalore",
    micro_market: "Baikampady",
    type: "Industrial/Warehouse",
    grade: "B+",
    gross_yield_pct: 6.0,
    net_yield_pct: 5.2,
    market_value_cr: 4.8
  },
  {
    property_id: "BLR-OFF-042",
    name: "Outer Ring Road Tech Zone Park",
    slug: "outer-ring-road-tech-zone-park",
    address: "Building B4, Marathahalli-Sarjapur ORR, Bengaluru, KA 560103",
    city: "Bengaluru",
    micro_market: "Outer Ring Road",
    type: "Office",
    grade: "A+",
    gross_yield_pct: 8.5,
    net_yield_pct: 7.8,
    market_value_cr: 125.0
  },
  {
    property_id: "MYS-OFF-102",
    name: "Koorgalli Electronics testing Cluster",
    slug: "koorgalli-electronics-testing-cluster",
    address: "Plot 82, Koorgalli Industrial Area, Mysore, KA 570018",
    city: "Mysore",
    micro_market: "Koorgalli",
    type: "Office",
    grade: "A",
    gross_yield_pct: 7.9,
    net_yield_pct: 7.1,
    market_value_cr: 18.5
  }
];
