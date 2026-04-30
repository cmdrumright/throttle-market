"use client";

import Image from "next/image";
import Link from "next/link";
import { saveListing, unsaveListing } from "@/lib/api";
import type { Listing } from "@/types";
import StatusBadge from "./StatusBadge";
import { useState } from "react";

export default function ListingCard({
  listing,
  onSaveToggle,
}: {
  listing: Listing;
  onSaveToggle?: (id: number, saved: boolean) => void;
}) {
  const [saved, setSaved] = useState(listing.is_saved);
  const [saving, setSaving] = useState(false);

  async function toggleSave(e: React.MouseEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (saved) {
        await unsaveListing(listing.id);
        setSaved(false);
        onSaveToggle?.(listing.id, false);
      } else {
        await saveListing(listing.id);
        setSaved(true);
        onSaveToggle?.(listing.id, true);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="flex gap-3 border border-gray-200 rounded-lg p-3 hover:border-gray-300 hover:shadow-sm transition-all bg-white"
    >
      <div className="w-24 h-20 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden">
        {listing.primary_photo_url ? (
          <Image
            src={listing.primary_photo_url}
            alt={`${listing.year} ${listing.make} ${listing.model}`}
            width={96}
            height={80}
            className="object-cover w-full h-full"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
            No photo
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold text-gray-900 truncate">
            {listing.year} {listing.make} {listing.model}
          </p>
          <button
            onClick={toggleSave}
            className="flex-shrink-0 text-xl leading-none"
            aria-label={saved ? "Unsave listing" : "Save listing"}
          >
            {saved ? "♥" : "🤍"}
          </button>
        </div>
        <p className="text-blue-600 font-medium text-sm">
          ${Number(listing.price).toLocaleString()} &middot;{" "}
          {listing.mileage.toLocaleString()} mi
        </p>
        <p className="text-gray-500 text-xs mt-0.5 capitalize">
          {listing.bike_type.replace("_", "/")} &middot;{" "}
          {listing.color === "custom" ? listing.color_custom : listing.color}
        </p>
        <div className="flex items-center justify-between mt-1">
          <p className="text-gray-400 text-xs">{listing.location_label}</p>
          <StatusBadge status={listing.status} />
        </div>
      </div>
    </Link>
  );
}
