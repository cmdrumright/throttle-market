"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import Link from "next/link";
import type { MapPin } from "@/types";
import StatusBadge from "./StatusBadge";

// Fix default icon paths broken by webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const ACTIVE_ICON = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const PENDING_ICON = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function ClickableMap({ onPinDrop }: { onPinDrop?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPinDrop?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

interface Props {
  pins?: MapPin[];
  onPinDrop?: (lat: number, lng: number) => void;
  selectedLat?: number;
  selectedLng?: number;
  height?: string;
  showLegend?: boolean;
}

export default function MapView({
  pins = [],
  onPinDrop,
  selectedLat,
  selectedLng,
  height = "100%",
  showLegend = false,
}: Props) {
  const center: [number, number] =
    selectedLat && selectedLng
      ? [selectedLat, selectedLng]
      : [36.17, -86.78]; // Nashville default

  return (
    <div style={{ height }}>
      {/* Legend */}
      {showLegend && (
        <div className="absolute bottom-8 right-4 z-[999] bg-white rounded-lg shadow border border-gray-200 px-3 py-2 text-xs space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-blue-500 inline-block" />
            Active
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-yellow-400 inline-block" />
            Pending View
          </div>
        </div>
      )}

      <MapContainer
        center={center}
        zoom={10}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {onPinDrop && <ClickableMap onPinDrop={onPinDrop} />}

        {selectedLat && selectedLng && (
          <Marker position={[selectedLat, selectedLng]} />
        )}

        {pins.map((pin) => (
          <Marker
            key={pin.id}
            position={[pin.location_lat, pin.location_lng]}
            icon={pin.status === "pending_viewing" ? PENDING_ICON : ACTIVE_ICON}
          >
            <Popup>
              <div className="text-sm w-48">
                <p className="font-semibold">
                  {pin.year} {pin.make} {pin.model}
                </p>
                <p className="text-blue-600">
                  ${Number(pin.price).toLocaleString()} &middot;{" "}
                  {pin.mileage.toLocaleString()} mi
                </p>
                <p className="text-gray-500 text-xs capitalize">
                  {pin.bike_type.replace("_", "/")} &middot; {pin.color}
                </p>
                <Link
                  href={`/listings/${pin.id}`}
                  className="mt-2 block text-center bg-blue-600 text-white text-xs py-1 rounded hover:bg-blue-700"
                >
                  View Listing
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
