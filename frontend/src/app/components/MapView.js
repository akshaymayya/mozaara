"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function MapView({ cities, onSelectCity, selectedCity }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});

  useEffect(() => {
    if (typeof window === "undefined" || !mapContainerRef.current) return;

    // Initialize map if not initialized
    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        center: [14.6, 75.9], // Center of Karnataka
        zoom: 7.2,
        zoomControl: false,
        attributionControl: false,
      });

      // Add clean, modern, dark/light maps layer (CartoDB Positron is premium and clean)
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
      }).addTo(mapRef.current);

      L.control.zoom({ position: "bottomright" }).addTo(mapRef.current);
    }

    // Update markers when cities change
    // Clear old markers first
    Object.values(markersRef.current).forEach(marker => {
      if (mapRef.current) mapRef.current.removeLayer(marker);
    });
    markersRef.current = {};

    cities.forEach(city => {
      const { city_name, latitude, longitude, overall_demand_score } = city;
      
      // Determine color based on score (high score = more intense purple/indigo)
      const pulseColor = overall_demand_score >= 9.0 ? "#6d28d9" : "#7c3aed";
      
      // Custom pulsing HTML marker to fit our Bricolage / Merridanne design language
      const customIcon = L.divIcon({
        className: "custom-pulse-marker",
        html: `
          <div style="position: relative; display: flex; align-items: center; justify-content: center;">
            <div style="
              position: absolute; 
              width: 24px; 
              height: 24px; 
              background-color: ${pulseColor}; 
              opacity: 0.3; 
              border-radius: 50%; 
              animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
            "></div>
            <div style="
              position: relative; 
              width: 12px; 
              height: 12px; 
              background-color: ${pulseColor}; 
              border: 2px solid white; 
              border-radius: 50%; 
              box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            "></div>
            <span style="
              position: absolute; 
              left: 20px; 
              white-space: nowrap; 
              background-color: #0c0d12; 
              color: #fbfaf7; 
              padding: 2px 8px; 
              font-size: 10px; 
              font-weight: 700; 
              border-radius: 4px;
              font-family: var(--font-body), sans-serif;
              border: 1px solid rgba(255,255,255,0.1);
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            ">${city_name} (${overall_demand_score})</span>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [6, 6]
      });

      const marker = L.marker([latitude, longitude], { icon: customIcon })
        .addTo(mapRef.current)
        .on("click", () => {
          onSelectCity(city_name);
        });

      markersRef.current[city_name] = marker;
    });

    // Clean up animation CSS
    const styleId = "pulse-marker-style";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
        @keyframes ping {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }

  }, [cities, onSelectCity]);

  // Pan to selected city
  useEffect(() => {
    if (!mapRef.current || !selectedCity) return;
    const city = cities.find(c => c.city_name === selectedCity);
    if (city) {
      mapRef.current.setView([city.latitude, city.longitude], 7.5, {
        animate: true,
        duration: 1.0
      });
    }
  }, [selectedCity, cities]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", minHeight: "350px" }}>
      <div 
        ref={mapContainerRef} 
        style={{ width: "100%", height: "100%", borderRadius: "12px", border: "1px solid #e4e4e7" }} 
      />
      <div style={{
        position: "absolute",
        top: "12px",
        left: "12px",
        zIndex: 1000,
        backgroundColor: "rgba(12, 13, 18, 0.9)",
        backdropFilter: "blur(4px)",
        color: "#fbfaf7",
        padding: "8px 12px",
        borderRadius: "6px",
        fontSize: "11px",
        fontFamily: "var(--font-body), sans-serif",
        border: "1px solid rgba(255, 255, 255, 0.15)",
        boxShadow: "0 4px 6px rgba(0,0,0,0.15)"
      }}>
        <div style={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>🌍 Heatmap Zones</div>
        <div style={{ color: "#94a3b8", marginTop: "2px" }}>Select a node to inspect local demand drivers</div>
      </div>
    </div>
  );
}
