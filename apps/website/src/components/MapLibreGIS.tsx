"use client";

import React, { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

interface MapLibreGISProps {
  selectedHotspot: string;
  setSelectedHotspot: (hotspot: string) => void;
  mapOverlay: "none" | "flood" | "corridor";
}

export default function MapLibreGIS({
  selectedHotspot,
  setSelectedHotspot,
  mapOverlay,
}: MapLibreGISProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  // Hotspots definitions with coordinates [lng, lat]
  const hotspots: Record<string, { name: string; coords: [number, number] }> = {
    baikampady: { name: "Baikampady KIADB", coords: [74.8016, 12.9602] },
    surathkal: { name: "Surathkal IT Beach", coords: [74.7943, 13.0118] },
    koorgalli: { name: "Koorgalli Cluster", coords: [76.5930, 12.3382] },
  };

  const maptilerKey = process.env.NEXT_PUBLIC_MAPTILER_API_KEY || "5wMvwlroG1sPWgLhrnPs";

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    // Initialize MapLibre GL Map using MapTiler Premium Dataviz Dark style
    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${maptilerKey}`,
      center: [74.815, 12.965], // Center on Coastal Karnataka region
      zoom: 11.5,
      attributionControl: false,
    });

    map.current.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    map.current.on("load", () => {
      if (!map.current) return;

      // Add NH-66 Gati Shakti Corridor GeoJSON Source & Layer
      map.current.addSource("nh66-corridor", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: [
              [74.7943, 13.0118], // Surathkal
              [74.8016, 12.9602], // Baikampady
              [74.8197, 12.9197], // New Mangalore Port
              [74.8450, 12.8700], // Mangalore Bypass
            ],
          },
        },
      });

      map.current.addLayer({
        id: "nh66-corridor-layer",
        type: "line",
        source: "nh66-corridor",
        layout: {
          "line-join": "round",
          "line-cap": "round",
        },
        paint: {
          "line-color": "#10b981",
          "line-width": 3,
          "line-opacity": 0.8,
        },
      });

      // Initially set corridor layer visibility based on state
      map.current.setLayoutProperty(
        "nh66-corridor-layer",
        "visibility",
        mapOverlay === "corridor" ? "visible" : "none"
      );

      // Add NDMA Flood Vulnerability GeoJSON Source & Layer
      map.current.addSource("flood-zone", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: {
            type: "Polygon",
            coordinates: [
              [
                [74.7800, 12.9800],
                [74.8200, 12.9800],
                [74.8300, 12.9400],
                [74.7900, 12.9300],
                [74.7800, 12.9800],
              ],
            ],
          },
        },
      });

      map.current.addLayer({
        id: "flood-zone-layer",
        type: "fill",
        source: "flood-zone",
        layout: {},
        paint: {
          "fill-color": "#ef4444",
          "fill-opacity": 0.15,
        },
      });

      map.current.addLayer({
        id: "flood-zone-outline",
        type: "line",
        source: "flood-zone",
        layout: {},
        paint: {
          "line-color": "#ef4444",
          "line-width": 1.5,
          "line-opacity": 0.4,
          "line-dasharray": [2, 2],
        },
      });

      // Initially set flood layers visibility based on state
      const floodVisibility = mapOverlay === "flood" ? "visible" : "none";
      map.current.setLayoutProperty("flood-zone-layer", "visibility", floodVisibility);
      map.current.setLayoutProperty("flood-zone-outline", "visibility", floodVisibility);
    });

    // Add Interactive Markers for Hotspots
    Object.entries(hotspots).forEach(([key, spot]) => {
      if (!map.current) return;

      // Create a custom element for the marker matching Mozaara's premium theme
      const el = document.createElement("div");
      el.className = "custom-marker";
      el.style.width = "14px";
      el.style.height = "14px";
      el.style.borderRadius = "50%";
      el.style.border = "2px solid #ffffff";
      el.style.cursor = "pointer";
      el.style.boxShadow = "0 0 10px rgba(124, 58, 237, 0.5)";
      el.style.transition = "transform 0.2s";

      // Color active hotspot in violet, others in dark gray
      const updateMarkerStyle = (activeKey: string) => {
        if (key === activeKey) {
          el.style.backgroundColor = "#7c3aed";
          el.style.transform = "scale(1.25)";
        } else {
          el.style.backgroundColor = "#3f3f46";
          el.style.transform = "scale(1)";
        }
      };

      updateMarkerStyle(selectedHotspot);

      // Save marker reference on element to update style on state changes
      (el as any).updateStyle = updateMarkerStyle;

      // Create and add marker to the map
      new maplibregl.Marker({ element: el })
        .setLngLat(spot.coords)
        .addTo(map.current);

      // Handle marker click events
      el.addEventListener("click", () => {
        setSelectedHotspot(key);
        // Fly smoothly to the clicked hotspot
        map.current?.flyTo({
          center: spot.coords,
          zoom: 12,
          speed: 0.8,
          curve: 1,
        });
      });
    });

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Update overlay layers visibility dynamically
  useEffect(() => {
    if (!map.current || !map.current.isStyleLoaded()) return;

    if (map.current.getLayer("nh66-corridor-layer")) {
      map.current.setLayoutProperty(
        "nh66-corridor-layer",
        "visibility",
        mapOverlay === "corridor" ? "visible" : "none"
      );
    }

    const floodVisibility = mapOverlay === "flood" ? "visible" : "none";
    if (map.current.getLayer("flood-zone-layer")) {
      map.current.setLayoutProperty("flood-zone-layer", "visibility", floodVisibility);
    }
    if (map.current.getLayer("flood-zone-outline")) {
      map.current.setLayoutProperty("flood-zone-outline", "visibility", floodVisibility);
    }
  }, [mapOverlay]);

  // Update marker focus and fly-to when selectedHotspot state changes in the parent
  useEffect(() => {
    if (!map.current) return;

    // Update marker elements colors
    const markerElements = mapContainer.current?.querySelectorAll(".custom-marker");
    markerElements?.forEach((el: any) => {
      if (el.updateStyle) {
        el.updateStyle(selectedHotspot);
      }
    });

    // Fly to active hotspot
    const activeSpot = hotspots[selectedHotspot];
    if (activeSpot) {
      map.current.flyTo({
        center: activeSpot.coords,
        zoom: selectedHotspot === "koorgalli" ? 10.5 : 12,
        speed: 1,
      });
    }
  }, [selectedHotspot]);

  return (
    <div className="w-full h-full min-h-[380px] relative overflow-hidden">
      <div ref={mapContainer} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
