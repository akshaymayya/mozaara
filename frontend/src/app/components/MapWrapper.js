"use client";

import dynamic from "next/dynamic";

// Dynamically import MapView with SSR disabled to prevent window-undefined errors
const DynamicMap = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[350px] bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center">
      <div className="flex flex-col items-center gap-2">
        <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-slate-500 font-medium">Loading Interactive GIS Map...</span>
      </div>
    </div>
  ),
});

export default function MapWrapper(props) {
  return <DynamicMap {...props} />;
}
