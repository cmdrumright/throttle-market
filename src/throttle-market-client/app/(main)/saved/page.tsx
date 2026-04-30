"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { getSavedListings, unsaveListing } from "@/lib/api";
import type { SavedListing } from "@/types";
import StatusBadge from "@/components/StatusBadge";

export default function SavedListingsPage() {
  const [saved, setSaved] = useState<SavedListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSavedListings()
      .then(setSaved)
      .finally(() => setLoading(false));
  }, []);

  async function handleUnsave(listingId: number) {
    await unsaveListing(listingId);
    setSaved((prev) => prev.filter((s) => s.listing.id !== listingId));
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/listings" className="text-sm text-gray-500 hover:text-gray-700">
          ← Back
        </Link>
        <h1 className="text-xl font-bold text-gray-900 flex-1">Saved Listings</h1>
        {!loading && (
          <span className="text-sm text-gray-500">{saved.length} saved</span>
        )}
      </div>

      {loading && <p className="text-gray-400 text-sm">Loading…</p>}

      {!loading && saved.length === 0 && (
        <p className="text-gray-400 text-sm">No saved listings yet.</p>
      )}

      <div className="space-y-3">
        {saved.map(({ listing }) => (
          <Link
            key={listing.id}
            href={`/listings/${listing.id}`}
            className="flex gap-3 border border-gray-200 rounded-lg p-3 hover:border-gray-300 bg-white"
          >
            <div className="w-20 h-16 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden">
              {listing.primary_photo_url ? (
                <Image
                  src={listing.primary_photo_url}
                  alt=""
                  width={80}
                  height={64}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                  No photo
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 truncate">
                {listing.year} {listing.make} {listing.model}
              </p>
              <p className="text-blue-600 text-sm">
                ${Number(listing.price).toLocaleString()} &middot;{" "}
                {listing.mileage.toLocaleString()} mi &middot;{" "}
                <span className="capitalize">{listing.bike_type.replace("_", "/")}</span>
              </p>
              <p className="text-gray-400 text-xs">{listing.location_label}</p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <StatusBadge status={listing.status} />
              <button
                onClick={(e) => { e.preventDefault(); handleUnsave(listing.id); }}
                className="text-sm text-gray-400 hover:text-red-500"
                aria-label="Unsave"
              >
                ♥
              </button>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
