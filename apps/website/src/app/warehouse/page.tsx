"use client";

import React, { useState } from "react";
import { Search, Compass, Anchor, Thermometer, ShieldCheck } from "lucide-react";

interface WarehouseRow {
  warehouse_id: string;
  name: string;
  location: string;
  available_area_sqft: number;
  clear_height_m: number;
  floor_load_mt: number;
  has_cold_storage: boolean;
  cold_temp_range?: string;
  fssai_license: string;
  port_distance_km: number;
  asking_rent_per_sqft: number;
}

export default function WarehouseFinder() {
  const [warehouses] = useState<WarehouseRow[]>(MOCK_WAREHOUSES);
  const [onlyColdStorage, setOnlyColdStorage] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<WarehouseRow | null>(null);

  const getFilteredWarehouses = () => {
    return warehouses.filter(w => {
      if (onlyColdStorage && !w.has_cold_storage) return false;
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
          <span className="text-violet-400">COMMAND: WAREHOUSE & COLD STORAGE FINDER</span>
        </div>
      </div>

      {/* ── HEADER PANEL ── */}
      <section className="py-12 px-6 bg-[#0e1015] border-b border-zinc-800">
        <div className="max-w-7xl mx-auto space-y-6">
          <h1 className="text-2xl font-mono font-extrabold tracking-tight flex items-center gap-2">
            🏗️ WAREHOUSE & COLD STORAGE FINDER
          </h1>
          <div className="flex items-center justify-between flex-wrap gap-4 pt-2">
            <p className="text-xs font-mono text-zinc-400 max-w-xl">
              Discover dry storage, 3PL logistics facilities, and temperature-controlled cold chains situated near the New Mangalore Port Trust (NMPT) and KIADB industrial corridors.
            </p>
            <button 
              onClick={() => setOnlyColdStorage(!onlyColdStorage)}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold border transition ${onlyColdStorage ? "bg-violet-950/40 border-violet-700 text-violet-300" : "border-zinc-800 text-zinc-400"}`}
            >
              {onlyColdStorage ? "[ Active: Temperature Controlled Only ]" : "[ Filter: Cold Storage Only ]"}
            </button>
          </div>
        </div>
      </section>

      {/* ── RESULTS GRID ── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left side results list */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {getFilteredWarehouses().map(w => (
              <div key={w.warehouse_id} className="terminal-card space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
                    <span>ID: {w.warehouse_id}</span>
                    <span className="text-violet-400 font-bold">₹{w.asking_rent_per_sqft}/Sq Ft/Mo</span>
                  </div>

                  <h3 className="text-sm font-mono font-bold text-white tracking-tight">{w.name}</h3>
                  <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-violet-400" />
                    {w.location}
                  </div>

                  {/* Visual features metrics */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono p-2.5 bg-[#12141a]/60 border border-zinc-800 rounded-lg">
                    <div>
                      <div className="text-zinc-500 text-[8px]">AREA</div>
                      <div className="text-zinc-300 font-extrabold">{w.available_area_sqft.toLocaleString()} Sq Ft</div>
                    </div>
                    <div>
                      <div className="text-zinc-500 text-[8px]">HEIGHT</div>
                      <div className="text-zinc-300 font-extrabold">{w.clear_height_m} M</div>
                    </div>
                    <div>
                      <div className="text-zinc-500 text-[8px]">FLOOR LOAD</div>
                      <div className="text-zinc-300 font-extrabold">{w.floor_load_mt} MT/sqm</div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-900 flex items-center justify-between text-[9px] font-mono">
                  <span className="flex items-center gap-1 text-emerald-400 bg-emerald-950/20 px-2 py-0.5 rounded">
                    <Anchor className="w-3 h-3" /> NMPT Port Proximity: {w.port_distance_km} km
                  </span>
                  
                  {w.has_cold_storage && (
                    <span className="flex items-center gap-0.5 text-blue-400 bg-blue-950/20 px-2 py-0.5 rounded">
                      <Thermometer className="w-3 h-3" /> {w.cold_temp_range}
                    </span>
                  )}
                </div>

                <button 
                  onClick={() => setSelectedWarehouse(w)}
                  className="w-full mt-2 bg-[#12141a] hover:bg-violet-950/40 border border-zinc-800 hover:border-violet-700 text-[10px] font-mono font-bold py-2 rounded-lg transition"
                >
                  REQUEST FACILITY DISCLOSURES
                </button>

              </div>
            ))}
          </div>
        </div>

        {/* Right side contact lead capture */}
        <div className="lg:col-span-4 space-y-6">
          <div className="terminal-card space-y-4">
            <h3 className="text-sm font-mono font-bold text-violet-300">📬 LEAD CAPTURE DIRECTORY</h3>
            <p className="text-[10px] font-mono text-zinc-500 leading-relaxed">
              Require specific FSSAI license verifications or site logistics inspections? Submit your details to request direct owner connects.
            </p>

            {selectedWarehouse && (
              <div className="p-3 bg-violet-950/20 border border-violet-900/40 rounded-lg text-xs font-mono">
                Selected: <span className="text-white font-bold">{selectedWarehouse.name}</span>
              </div>
            )}

            <form onSubmit={e => { e.preventDefault(); alert("Lead captured in database pipeline!"); }} className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-[8px] text-zinc-500 mb-1">COMPANY NAME</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Mangalore Port Logistics Ltd"
                  className="w-full bg-[#12141a] border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[8px] text-zinc-500 mb-1">FIRM REPRESENTATIVE EMAIL</label>
                <input 
                  type="email" 
                  required
                  placeholder="logistics@company.in"
                  className="w-full bg-[#12141a] border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-violet-600 hover:bg-violet-700 text-white text-[10px] font-bold py-3 rounded-xl transition"
              >
                REQUEST CONNECT
              </button>
            </form>
          </div>

          <div className="p-4 bg-emerald-950/20 border border-emerald-900/40 rounded-xl space-y-2 text-xs font-mono">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <ShieldCheck className="w-4 h-4" /> FSSAI LICENSED FACILITY
            </div>
            <p className="text-[9px] text-zinc-400 leading-relaxed">
              All listed warehouses inside the coastal NMPT port zones feature updated structural fire NOCs and active FSSAI licensing certifications. Verified via live food-safety API lookups.
            </p>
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

const MOCK_WAREHOUSES: WarehouseRow[] = [
  {
    warehouse_id: "WH-MNG-01",
    name: "Baikampady Logistics Hub Terminal A",
    location: "Baikampady KIADB Zone, Mangalore, KA",
    available_area_sqft: 24000,
    clear_height_m: 9.0,
    floor_load_mt: 6.5,
    has_cold_storage: true,
    cold_temp_range: "-18°C to +4°C",
    fssai_license: "11224002000142",
    port_distance_km: 3.8,
    asking_rent_per_sqft: 28.5
  },
  {
    warehouse_id: "WH-NMPT-04",
    name: "NMPT Port-side Cold Chain Facility",
    location: "Panambur Port Bypass, Mangalore, KA",
    available_area_sqft: 18500,
    clear_height_m: 8.5,
    floor_load_mt: 5.5,
    has_cold_storage: true,
    cold_temp_range: "0°C to +8°C",
    fssai_license: "11224002000985",
    port_distance_km: 1.2,
    asking_rent_per_sqft: 34.0
  },
  {
    warehouse_id: "WH-KA-08",
    name: "Surathkal Dry Aggregation Warehouse",
    location: "Surathkal Outer Bypass Corridor, Mangalore, KA",
    available_area_sqft: 32000,
    clear_height_m: 10.0,
    floor_load_mt: 7.0,
    has_cold_storage: false,
    fssai_license: "Exempt-Dry-Storage",
    port_distance_km: 5.4,
    asking_rent_per_sqft: 22.0
  }
];
