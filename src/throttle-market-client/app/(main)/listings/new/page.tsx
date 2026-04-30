"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createListing, uploadPhotos } from "@/lib/api";
import { BIKE_TYPES, COLORS, CONDITIONS, type BikeType, type Color, type Condition } from "@/types";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 40 }, (_, i) => CURRENT_YEAR - i);

export default function NewListingPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [form, setForm] = useState({
    make: "",
    model: "",
    year: CURRENT_YEAR,
    mileage: "",
    price: "",
    bike_type: "" as BikeType | "",
    color: "" as Color | "",
    color_custom: "",
    condition: "" as Condition | "",
    description: "",
    location_lat: 0,
    location_lng: 0,
    location_label: "",
  });

  function set(key: keyof typeof form, value: string | number) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handlePinDrop(lat: number, lng: number) {
    setForm((f) => ({ ...f, location_lat: lat, location_lng: lng }));
    // Reverse geocode label using Nominatim
    fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`)
      .then((r) => r.json())
      .then((d) => {
        const addr = d.address;
        const label = [addr.city ?? addr.town ?? addr.village, addr.state]
          .filter(Boolean)
          .join(", ");
        setForm((f) => ({ ...f, location_label: label || d.display_name }));
      })
      .catch(() => {});
  }

  function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setPhotos((prev) => [...prev, ...files].slice(0, 8));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.location_lat || !form.location_lng) {
      setError("Please drop a pin on the map to set the location.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const listing = await createListing({
        ...form,
        year: Number(form.year),
        mileage: Number(form.mileage),
        price: form.price,
      } as any);
      if (photos.length) {
        await uploadPhotos(listing.id, photos);
      }
      router.push(`/listings/${listing.id}`);
    } catch (err: any) {
      const d = err?.data ?? {};
      setError(Object.values(d).flat().join(" ") || "Failed to create listing.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-900 mb-6">New Listing</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Make</label>
            <input required className={inputCls} value={form.make} onChange={(e) => set("make", e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
            <input required className={inputCls} value={form.model} onChange={(e) => set("model", e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
            <select required className={inputCls} value={form.year} onChange={(e) => set("year", Number(e.target.value))}>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mileage</label>
            <input required type="number" min={0} className={inputCls} value={form.mileage} onChange={(e) => set("mileage", e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
            <input required type="number" min={0} step="0.01" className={inputCls} value={form.price} onChange={(e) => set("price", e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bike Type</label>
            <select required className={inputCls} value={form.bike_type} onChange={(e) => set("bike_type", e.target.value)}>
              <option value="">Select…</option>
              {BIKE_TYPES.map((bt) => <option key={bt.value} value={bt.value}>{bt.label}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
            <select required className={inputCls} value={form.color} onChange={(e) => set("color", e.target.value)}>
              <option value="">Select…</option>
              {COLORS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
            <select required className={inputCls} value={form.condition} onChange={(e) => set("condition", e.target.value)}>
              <option value="">Select…</option>
              {CONDITIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
        </div>

        {form.color === "custom" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Custom Color</label>
            <input required className={inputCls} value={form.color_custom} onChange={(e) => set("color_custom", e.target.value)} />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            rows={4}
            className={inputCls}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Photos <span className="text-gray-400 font-normal">(up to 8, 5 MB each)</span>
          </label>
          <div className="flex flex-wrap gap-2 mt-1">
            {photos.map((f, i) => (
              <div key={i} className="relative w-20 h-16 rounded overflow-hidden bg-gray-100">
                <img
                  src={URL.createObjectURL(f)}
                  alt={`Photo ${i + 1}`}
                  className="object-cover w-full h-full"
                />
                <button
                  type="button"
                  onClick={() => setPhotos((prev) => prev.filter((_, j) => j !== i))}
                  className="absolute top-0 right-0 bg-black/50 text-white text-xs px-1"
                >
                  ×
                </button>
              </div>
            ))}
            {photos.length < 8 && (
              <label className="w-20 h-16 flex items-center justify-center border-2 border-dashed border-gray-300 rounded cursor-pointer hover:border-blue-400 text-gray-400 text-2xl">
                +
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handlePhotoSelect}
                />
              </label>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location — drop a pin where the bike is
          </label>
          <div className="rounded-lg overflow-hidden border border-gray-200">
            <MapView onPinDrop={handlePinDrop} selectedLat={form.location_lat || undefined} selectedLng={form.location_lng || undefined} height="240px" />
          </div>
          {form.location_label && (
            <p className="text-xs text-gray-500 mt-1">{form.location_label}</p>
          )}
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Posting…" : "Post Listing"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
