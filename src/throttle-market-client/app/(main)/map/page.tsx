"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { getMapPins } from "@/lib/api";
import type { MapPin } from "@/types";

// Leaflet must be loaded client-side only
const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function MapPage() {
  const [pins, setPins] = useState<MapPin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMapPins()
      .then(setPins)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="h-full relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/60 z-10">
          <p className="text-gray-500 text-sm">Loading map…</p>
        </div>
      )}
      <MapView pins={pins} showLegend />
    </div>
  );
}
