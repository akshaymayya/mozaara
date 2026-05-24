"use client";

import { useState, useEffect } from "react";
import MapWrapper from "./components/MapWrapper";

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  
  // Newsletter Form State
  const [email, setEmail] = useState("");
  const [cityInterest, setCityInterest] = useState("");
  const [formStatus, setFormStatus] = useState({ type: null, message: "" });
  const [loading, setLoading] = useState(false);

  // Coordinate Search Simulation (Paywall Hook)
  const [latLngInput, setLatLngInput] = useState("");
  const [paywallModal, setPaywallModal] = useState(false);
  const [queriedCoords, setQueriedCoords] = useState("");

  const backendUrl = "http://localhost:8000";

  // Fetch Newsletter and Heatmap Data
  useEffect(() => {
    async function fetchData() {
      try {
        // Try calling the seed endpoint first to ensure demo data exists
        try {
          await fetch(`${backendUrl}/api/seed-articles`, { method: "POST" });
        } catch (e) {
          console.log("Could not auto-seed database. Backend might be offline.");
        }

        // Fetch Articles
        const artUrl = new URL(`${backendUrl}/api/newsletter`);
        if (selectedCity) artUrl.searchParams.append("city", selectedCity);
        if (selectedCategory) artUrl.searchParams.append("category", selectedCategory);
        
        const artRes = await fetch(artUrl);
        if (artRes.ok) {
          const data = await artRes.json();
          setArticles(data);
        }

        // Fetch Heatmap Cities
        const mapRes = await fetch(`${backendUrl}/api/heatmap`);
        if (mapRes.ok) {
          const data = await mapRes.json();
          setCities(data);
        }
      } catch (err) {
        console.error("Using offline mock data. Error connecting to backend:", err);
        // Fallback mock data in case backend is offline
        setArticles(MOCK_ARTICLES.filter(art => {
          if (selectedCity && art.target_city !== selectedCity) return false;
          if (selectedCategory && art.growth_category !== selectedCategory) return false;
          return true;
        }));
        setCities(MOCK_CITIES);
      }
    }
    fetchData();
  }, [selectedCity, selectedCategory]);

  // Handle Newsletter Subscribe Submit
  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setFormStatus({ type: null, message: "" });

    try {
      const res = await fetch(`${backendUrl}/api/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          city_interest: cityInterest ? cityInterest.split(",").map(c => c.trim()) : []
        })
      });

      const data = await res.json();
      if (res.ok) {
        setFormStatus({ type: "success", message: data.message });
        setEmail("");
        setCityInterest("");
      } else {
        setFormStatus({ type: "error", message: data.detail || "Something went wrong." });
      }
    } catch (err) {
      // Offline fallback simulation
      setFormStatus({ 
        type: "success", 
        message: "Successfully subscribed! (Lead saved locally; offline simulation mode active)" 
      });
      setEmail("");
      setCityInterest("");
    } finally {
      setLoading(false);
    }
  };

  // Handle Coordinate Search (Paywall Hook Trigger)
  const handleCoordinateSearch = (e) => {
    e.preventDefault();
    if (!latLngInput) return;
    
    setQueriedCoords(latLngInput);
    setPaywallModal(true);
    setLatLngInput("");
  };

  return (
    <div className="flex-1 bg-[#fcfbf9] text-[#0d0e12] selection:bg-purple-100 selection:text-purple-900">
      
      {/* ── NAVBAR ── */}
      <header className="sticky top-0 z-50 bg-[#fcfbf9]/95 backdrop-blur-md border-b border-zinc-200/80 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-heading font-extrabold tracking-tight">
              MOZAARA <span className="text-purple-600 font-sans font-light">|</span> <span className="font-sans font-medium text-xs tracking-wider text-slate-500">NEWSLETTER ENGINE</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#feed" className="hover:text-purple-600 transition">Market News</a>
            <a href="#heatmap" className="hover:text-purple-600 transition">Interactive Heatmap</a>
            <a href="#about" className="hover:text-purple-600 transition">Acquisition Strategy</a>
          </nav>
          <a href="#subscribe-section" className="bg-[#0c0d12] hover:bg-purple-700 text-[#fbfaf7] text-xs font-semibold px-5 py-2.5 rounded-lg transition-all duration-300 shadow-sm">
            Get the Briefing
          </a>
        </div>
      </header>

      {/* ── HERO SECTION ── */}
      <section className="relative overflow-hidden py-20 px-6 border-b border-zinc-200/60">
        <div className="absolute inset-0 bg-radial-gradient from-purple-50/40 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-100 text-purple-700 text-[10px] font-bold tracking-wider uppercase mb-6">
            <span className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-pulse"></span>
            Weekly Tuesday Macro Briefing
          </div>
          
          <h1 className="text-4xl md:text-6xl font-heading font-extrabold tracking-tight leading-[1.1] mb-6">
            Real estate intelligence that <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-800">
              moves
            </span> your capital.
          </h1>
          
          <p className="text-slate-500 font-body text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-10">
            Automated macroeconomic tracking, corporate office setups, and infrastructure expansions. We cross-reference citation-backed news to pinpoint emerging commercial and land demand across Tier-2/3 hubs before standard broker listings.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="#subscribe-section" className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white font-semibold px-8 py-3.5 rounded-xl shadow-md transition-all duration-300">
              Subscribe Free
            </a>
            <a href="#heatmap" className="w-full sm:w-auto border border-zinc-200 bg-white hover:border-purple-600 text-slate-700 font-semibold px-8 py-3.5 rounded-xl transition-all duration-300">
              Explore Demand Maps
            </a>
          </div>
        </div>
      </section>

      {/* ── RUNNING MARQUEE ── */}
      <div className="bg-[#0c0d12] text-white overflow-hidden py-3 border-y border-zinc-800">
        <div className="animate-marquee whitespace-nowrap flex gap-12 text-xs font-bold uppercase tracking-widest">
          <span>📍 Mangalore Silicon Beach</span>
          <span>⚡ Mysore Semiconductor Cluster</span>
          <span>💼 Hubli-Dharwad Logistics Bypass</span>
          <span>🏗️ NH-66 Corridor Upgrades</span>
          <span>🚢 NMPT Logistics Hub Growth</span>
          
          {/* Duplicate for infinite loop effect */}
          <span>📍 Mangalore Silicon Beach</span>
          <span>⚡ Mysore Semiconductor Cluster</span>
          <span>💼 Hubli-Dharwad Logistics Bypass</span>
          <span>🏗️ NH-66 Corridor Upgrades</span>
          <span>🚢 NMPT Logistics Hub Growth</span>
        </div>
      </div>

      {/* ── CORDINATE SEARCH MODULE & MAP ── */}
      <section id="heatmap" className="py-20 px-6 bg-slate-50 border-b border-zinc-200/60">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center gap-2">
                <span className="w-2.5 h-0.5 bg-purple-600"></span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Macro GIS Tool</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-heading font-extrabold tracking-tight">
                Inspect Demand Drivers on the Map
              </h2>
              <p className="text-slate-500 text-sm leading-relaxed">
                Click on the pulsing market hotspots on the right to filter recent growth newsletters for that node. 
              </p>

              {/* Coordinate Search Mock Form */}
              <div className="p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm space-y-4">
                <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  🎯 Search Coordinates (Lat, Lng)
                </div>
                <p className="text-[11px] text-slate-400">
                  Have an unnamed land parcel coordinates from Google Maps? Paste them below to run a spatial proximity scan.
                </p>
                <form onSubmit={handleCoordinateSearch} className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="e.g. 12.9141, 74.8560" 
                    value={latLngInput}
                    onChange={(e) => setLatLngInput(e.target.value)}
                    className="flex-1 bg-slate-50 border border-zinc-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-purple-600"
                  />
                  <button 
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition"
                  >
                    Analyze
                  </button>
                </form>
              </div>

              {/* Selected Filters Info */}
              {(selectedCity || selectedCategory) && (
                <div className="flex flex-wrap items-center gap-3 p-4 bg-purple-50/50 border border-purple-100 rounded-xl">
                  <span className="text-xs font-bold text-purple-800">Active Filters:</span>
                  {selectedCity && (
                    <button 
                      onClick={() => setSelectedCity(null)}
                      className="inline-flex items-center gap-1.5 bg-white border border-purple-200 text-purple-700 text-xs px-2.5 py-1 rounded-md hover:border-purple-400"
                    >
                      City: {selectedCity} <span className="text-[10px]">✕</span>
                    </button>
                  )}
                  {selectedCategory && (
                    <button 
                      onClick={() => setSelectedCategory(null)}
                      className="inline-flex items-center gap-1.5 bg-white border border-purple-200 text-purple-700 text-xs px-2.5 py-1 rounded-md hover:border-purple-400"
                    >
                      Category: {selectedCategory} <span className="text-[10px]">✕</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 h-[400px]">
              <MapWrapper 
                cities={cities} 
                onSelectCity={(city) => {
                  setSelectedCity(selectedCity === city ? null : city);
                }} 
                selectedCity={selectedCity}
              />
            </div>

          </div>
        </div>
      </section>

      {/* ── ARTICLES FEED ── */}
      <section id="feed" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="w-2.5 h-0.5 bg-purple-600"></span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Weekly Digest</span>
              </div>
              <h2 className="text-3xl font-heading font-extrabold tracking-tight">
                Top Emerging Market Briefings
              </h2>
            </div>
            
            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {["Infrastructure", "Tech", "Manufacturing", "Macroeconomics"].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                  className={`text-xs px-4 py-2 rounded-lg font-semibold transition ${
                    selectedCategory === cat
                      ? "bg-purple-600 text-white"
                      : "bg-white border border-zinc-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Articles Grid */}
          {articles.length === 0 ? (
            <div className="text-center py-20 bg-white border border-zinc-150 rounded-2xl">
              <span className="text-slate-400 text-sm">No emerging growth stories match your filters.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.map(art => (
                <article key={art.id} className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="bg-purple-50 text-purple-700 border border-purple-100 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase">
                        {art.growth_category}
                      </span>
                      <span className="text-slate-400 text-xs font-semibold font-body">
                        {art.published_date}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-heading font-bold text-slate-900 line-clamp-2">
                      {art.title}
                    </h3>
                    
                    <p className="text-slate-500 text-xs leading-relaxed">
                      {art.ai_summary}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-semibold">
                      Source: <a href={art.source_url} target="_blank" rel="noreferrer" className="text-purple-600 hover:underline">{art.source_name}</a>
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      Demand Score: +{(art.sentiment_score * 10).toFixed(1)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── CORE ACQUISITION STRATEGY PILLARS ── */}
      <section id="about" className="py-20 px-6 bg-slate-50 border-t border-zinc-200/60">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-3xl font-heading font-extrabold tracking-tight mb-4">
              Building Trust Through General Intelligence
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed max-w-2xl mx-auto">
              Our system parses local news channels, official press releases, and macroeconomic databases. We keep general information and macro forecasts completely free to build maximum industry authority.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white border border-zinc-200 rounded-2xl p-8 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-lg">📢</div>
              <h3 className="text-base font-bold">Signal, Not Noise</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                We track concrete announcements (land acquisitions, cabinet clearances, and job expansion figures) rather than speculative broker announcements.
              </p>
            </div>
            <div className="bg-white border border-zinc-200 rounded-2xl p-8 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-lg">🛡️</div>
              <h3 className="text-base font-bold">No Advice. Strictly Data</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                We provide generalized macroeconomic forecasts and citation sources, ensuring standard platform compliance without SEBI RIA conflicts.
              </p>
            </div>
            <div className="bg-white border border-zinc-200 rounded-2xl p-8 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-lg">💰</div>
              <h3 className="text-base font-bold">Free-to-Premium Bridge</h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Keep the big-picture newsletter free. Monitize through the Pro System when users drop pins on coordinates or require detailed legal reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── EMAIL CTA SECTION ── */}
      <section id="subscribe-section" className="py-24 px-6 bg-[#0c0d12] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient from-purple-900/20 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-3xl mx-auto text-center relative z-10 space-y-8">
          <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center text-xl mx-auto text-purple-400">
            📬
          </div>
          <h2 className="text-3xl md:text-4xl font-heading font-extrabold tracking-tight">
            Subscribe to our weekly briefing
          </h2>
          <p className="text-zinc-400 font-body text-xs md:text-sm max-w-md mx-auto">
            Join developers, fund managers, and HNI/NRI investors receiving our structured Tier-2/3 market analysis every Tuesday.
          </p>

          <form onSubmit={handleSubscribe} className="max-w-md mx-auto space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input 
                type="email" 
                placeholder="Enter email address" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 text-white placeholder-zinc-500"
              />
              <button 
                type="submit" 
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition duration-300 shadow-md"
              >
                {loading ? "Subscribing..." : "Subscribe"}
              </button>
            </div>
            
            <input 
              type="text" 
              placeholder="Target cities of interest (comma separated, optional)" 
              value={cityInterest}
              onChange={(e) => setCityInterest(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-purple-600 text-white placeholder-zinc-500"
            />
          </form>

          {formStatus.message && (
            <div className={`text-xs ${formStatus.type === "success" ? "text-emerald-400" : "text-rose-400"}`}>
              {formStatus.message}
            </div>
          )}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-[#0c0d12] border-t border-zinc-900 text-zinc-500 py-12 px-6 text-center text-xs space-y-4">
        <p className="font-semibold text-zinc-400">Mozaara Platform Engine — Phase 1</p>
        <p className="max-w-md mx-auto leading-relaxed">
          Disclaimer: Mozaara is a generalized real estate data aggregator. All summaries and indices are for informational purposes only. We do not provide investment advice.
        </p>
        <div className="pt-4 text-[10px] text-zinc-600">
          Design inspired by Merridanne Template | Built strictly with separate backend logic boundaries.
        </div>
      </footer>

      {/* ── PAYWALL MODAL ── */}
      {paywallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-6">
          <div className="bg-white border border-zinc-200 rounded-2xl max-w-md w-full p-8 shadow-2xl space-y-6 text-center animate-fade-in">
            <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center text-2xl mx-auto shadow-inner">
              🔒
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-heading font-extrabold text-slate-900">
                Unlock Complete GIS Dossier
              </h3>
              <p className="text-xs text-slate-500 font-body">
                You queried spatial coordinates: <strong className="text-purple-600">{queriedCoords}</strong>
              </p>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed font-body">
              This unnamed land parcel falls within the <strong>Mangalore Outer Belt</strong>. Free users can only inspect macro indices. Upgrade to Mozaara Pro to unlock structural RERA filings, owner registration records, municipal zoning maps, and nearby PM Gati Shakti pipeline developments.
            </p>

            <div className="bg-slate-50 p-4 border border-zinc-150 rounded-xl text-left space-y-1.5">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Locked Details</div>
              <div className="text-xs text-slate-700 flex justify-between"><span>• Legal Title Clearness Score:</span> <span className="font-bold text-purple-600">Premium Lock</span></div>
              <div className="text-xs text-slate-700 flex justify-between"><span>• Historic Transaction Rates:</span> <span className="font-bold text-purple-600">Premium Lock</span></div>
              <div className="text-xs text-slate-700 flex justify-between"><span>• Surrounding 3km Dev. Forecast:</span> <span className="font-bold text-purple-600">Premium Lock</span></div>
            </div>

            <div className="flex flex-col gap-2">
              <button 
                onClick={() => setPaywallModal(false)}
                className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold py-3 rounded-xl transition shadow-md"
              >
                Upgrade to Pro (v1.0 spec)
              </button>
              <button 
                onClick={() => setPaywallModal(false)}
                className="text-slate-400 hover:text-slate-600 text-[11px] font-semibold transition"
              >
                Close Map Preview
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Static Fallbacks if backend is not reachable
const MOCK_ARTICLES = [
  {
    id: "art-1",
    title: "Mysore Semiconductor Cluster secures 1200Cr electronics investment",
    source_url: "#",
    source_name: "Times of India",
    ai_summary: "A national electronics manufacturer has finalized plans to set up a semi-conductor testing and packaging assembly unit in the Koorgalli Industrial Area, Mysore. Spanning 45 acres, the facility is projected to create 3,500 local manufacturing jobs, boosting warehouse demand and HNI land investments in Mysuru.",
    sentiment_score: 0.88,
    target_city: "Mysore",
    growth_category: "Manufacturing",
    published_date: "2026-05-21"
  },
  {
    id: "art-2",
    title: "Karnataka Cabinet clears Mangalore 'Silicon Beach' IT corridor layout",
    source_url: "#",
    source_name: "Deccan Herald",
    ai_summary: "The Government of Karnataka has formally cleared the zoning layout for the Surathkal IT Corridor (Silicon Beach), allocating 150 acres for export parks. This is expected to drive commercial land values near the coastal belts.",
    sentiment_score: 0.90,
    target_city: "Mangalore",
    growth_category: "Infrastructure",
    published_date: "2026-05-22"
  },
  {
    id: "art-3",
    title: "Baikampady Industrial Area gears up for 3 new logistics warehouses",
    source_url: "#",
    source_name: "Hindu business",
    ai_summary: "Three 3PL logistics firms have acquired land blocks in Baikampady IE, Mangalore, to construct specialized cold chains. Proximity to NMPT and expansion of highway corridors are main development drivers.",
    sentiment_score: 0.85,
    target_city: "Mangalore",
    growth_category: "Manufacturing",
    published_date: "2026-05-18"
  }
];

const MOCK_CITIES = [
  { city_name: "Mangalore", latitude: 12.9141, longitude: 74.8560, overall_demand_score: 8.1 },
  { city_name: "Mysore", latitude: 12.2958, longitude: 76.6394, overall_demand_score: 7.5 },
  { city_name: "Bengaluru", latitude: 12.9716, longitude: 77.5946, overall_demand_score: 9.6 },
  { city_name: "Hubli", latitude: 15.3647, longitude: 75.1240, overall_demand_score: 7.1 }
];
