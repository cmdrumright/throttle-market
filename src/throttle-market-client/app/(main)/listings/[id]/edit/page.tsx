"use client";

import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getListing, updateListing, uploadPhotos, deletePhoto } from "@/lib/api";
import { BIKE_TYPES, COLORS, CONDITIONS, type BikeType, type Color, type Condition, type Listing } from "@/types";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 40 }, (_, i) => CURRENT_YEAR - i);

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [newPhotos, setNewPhotos] = useState<File[]>([]);
  const [listing, setListing] = useState<Listing | null>(null);
  const [form, setForm] = useState({
    make: "", model: "", year: CURRENT_YEAR, mileage: "", price: "",
    bike_type: "" as BikeType | "", color: "" as Color | "", color_custom: "",
    condition: "" as Condition | "", description: "",
    location_lat: 0, location_lng: 0, location_label: "",
  });

  useEffect(() => {
    if (!id) return;
    getListing(Number(id)).then((l) => {
      setListing(l);
      setForm({
        make: l.make, model: l.model, year: l.year,
        mileage: String(l.mileage), price: String(l.price),
        bike_type: l.bike_type, color: l.color, color_custom: l.color_custom,
        condition: l.condition, description: l.description,
        location_lat: l.location_lat, location_lng: l.location_lng,
        location_label: l.location_label,
      });
    }).finally(() => setLoading(false));
  }, [id]);

  function set(key: keyof typeof form, value: string | number) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handlePinDrop(lat: number, lng: number) {
    setForm((f) => ({ ...f, location_lat: lat, location_lng: lng }));
    fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`)
      .then((r) => r.json())
      .then((d) => {
        const addr = d.address;
        const label = [addr.city ?? addr.town ?? addr.village, addr.state].filter(Boolean).join(", ");
        setForm((f) => ({ ...f, location_label: label || d.display_name }));
      }).catch(() => {});
  }

  async function handleRemoveExistingPhoto(photoId: number) {
    if (!listing) return;
    await deletePhoto(photoId);
    setListing({ ...listing, photos: listing.photos.filter((p) => p.id !== photoId) });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const updated = await updateListing(Number(id), {
        ...form,
        year: Number(form.year),
        mileage: Number(form.mileage),
      } as any);
      if (newPhotos.length) {
        await uploadPhotos(Number(id), newPhotos);
      }
      router.push(`/listings/${id}`);
    } catch (err: any) {
      const d = err?.data ?? {};
      setError(Object.values(d).flat().join(" ") || "Failed to save.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

  if (loading) return <div className="p-6 text-gray-400 text-sm">Loading…</div>;
  if (!listing) return <div className="p-6 text-gray-500">Listing not found.</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Edit Listing</h1>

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
              {BIKE_TYPES.map((bt) => <option key={bt.value} value={bt.value}>{bt.label}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
            <select required className={inputCls} value={form.color} onChange={(e) => set("color", e.target.value)}>
              {COLORS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
            <select required className={inputCls} value={form.condition} onChange={(e) => set("condition", e.target.value)}>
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
          <textarea rows={4} className={inputCls} value={form.description} onChange={(e) => set("description", e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Photos</label>
          <div className="flex flex-wrap gap-3">
            {listing.photos.map((p) => (
              <div key={p.id} className="flex flex-col items-center gap-1">
                <div className="w-24 h-20 rounded overflow-hidden bg-gray-100">
                  <img src={p.url} alt="" className="object-cover w-full h-full" />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveExistingPhoto(p.id)}
                  className="text-xs text-red-500 hover:text-red-700 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
            {newPhotos.map((f, i) => (
              <div key={`new-${i}`} className="flex flex-col items-center gap-1">
                <div className="w-24 h-20 rounded overflow-hidden bg-gray-100">
                  <img src={URL.createObjectURL(f)} alt="" className="object-cover w-full h-full" />
                </div>
                <button
                  type="button"
                  onClick={() => setNewPhotos((prev) => prev.filter((_, j) => j !== i))}
                  className="text-xs text-red-500 hover:text-red-700 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
            {listing.photos.length + newPhotos.length < 8 && (
              <div className="flex flex-col items-center gap-1">
                <label className="w-24 h-20 flex items-center justify-center border-2 border-dashed border-gray-300 rounded cursor-pointer hover:border-blue-400 text-gray-400 text-2xl">
                  +
                  <input type="file" accept="image/*" multiple className="hidden"
                    onChange={(e) => setNewPhotos((prev) => [...prev, ...Array.from(e.target.files ?? [])].slice(0, 8 - listing.photos.length))} />
                </label>
                <span className="text-xs text-gray-400">Add photo</span>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <div className="rounded-lg overflow-hidden border border-gray-200">
            <MapView onPinDrop={handlePinDrop} selectedLat={form.location_lat} selectedLng={form.location_lng} height="240px" />
          </div>
          {form.location_label && <p className="text-xs text-gray-500 mt-1">{form.location_label}</p>}
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={submitting}
            className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
            {submitting ? "Saving…" : "Save Changes"}
          </button>
          <button type="button" onClick={() => router.back()}
            className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm hover:bg-gray-50">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
