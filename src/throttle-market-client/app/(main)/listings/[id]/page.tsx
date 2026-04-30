"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  deleteListing,
  getListing,
  saveListing,
  unsaveListing,
  updateListingStatus,
} from "@/lib/api";
import type { Listing } from "@/types";
import PhotoGallery from "@/components/PhotoGallery";
import StatusBadge from "@/components/StatusBadge";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (!id) return;
    getListing(Number(id))
      .then((l) => {
        setListing(l);
        // Check ownership by comparing seller id to stored user id
        const stored = localStorage.getItem("user_id");
        if (stored) setIsOwner(l.seller.id === Number(stored));
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function toggleSave() {
    if (!listing || saving) return;
    setSaving(true);
    try {
      if (listing.is_saved) {
        await unsaveListing(listing.id);
        setListing({ ...listing, is_saved: false });
      } else {
        await saveListing(listing.id);
        setListing({ ...listing, is_saved: true });
      }
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(s: Listing["status"]) {
    if (!listing) return;
    const updated = await updateListingStatus(listing.id, s);
    setListing(updated);
  }

  async function handleDelete() {
    if (!listing) return;
    if (!confirm("Delete this listing? This cannot be undone.")) return;
    await deleteListing(listing.id);
    router.push("/listings");
  }

  if (loading) {
    return <div className="p-6 text-gray-400 text-sm">Loading…</div>;
  }

  if (!listing) {
    return <div className="p-6 text-gray-500">Listing not found.</div>;
  }

  const displayColor =
    listing.color === "custom" ? listing.color_custom : listing.color;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <Link href="/listings" className="text-sm text-gray-500 hover:text-gray-700">
          ← Back to Listings
        </Link>
        <button
          onClick={toggleSave}
          className="text-xl"
          aria-label={listing.is_saved ? "Unsave" : "Save"}
        >
          {listing.is_saved ? "♥" : "🤍"} Save
        </button>
      </div>

      <div className="flex items-center justify-between mb-1">
        <StatusBadge status={listing.status} />
        <span className="text-xs text-gray-400">
          Posted {new Date(listing.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </span>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mt-2">
        {listing.year} {listing.make} {listing.model}
      </h1>
      <p className="text-2xl font-semibold text-blue-600 mt-1">
        ${Number(listing.price).toLocaleString()}
      </p>

      {listing.status === "pending_viewing" && (
        <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
          Someone is scheduled to view this bike. It may still be available — contact the seller for details.
        </div>
      )}

      <div className="mt-4">
        <PhotoGallery photos={listing.photos} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-sm border border-gray-200 rounded-lg divide-x divide-y">
        {[
          ["Mileage", `${listing.mileage.toLocaleString()} mi`],
          ["Bike Type", listing.bike_type.replace("_", "/")],
          ["Color", displayColor],
          ["Condition", listing.condition],
          ["Year", listing.year],
          ["Make", listing.make],
        ].map(([label, value]) => (
          <div key={String(label)} className="px-3 py-2">
            <span className="text-gray-500">{label}</span>{" "}
            <span className="font-medium capitalize">{value}</span>
          </div>
        ))}
      </div>

      {listing.description && (
        <div className="mt-4">
          <h2 className="font-semibold text-gray-800 mb-1">Description</h2>
          <p className="text-gray-600 text-sm whitespace-pre-line">{listing.description}</p>
        </div>
      )}

      <div className="mt-4">
        <h2 className="font-semibold text-gray-800 mb-2">Location</h2>
        <MapView
          selectedLat={listing.location_lat}
          selectedLng={listing.location_lng}
          height="200px"
        />
        {listing.location_label && (
          <p className="text-sm text-gray-500 mt-1">{listing.location_label}</p>
        )}
      </div>

      <p className="mt-4 text-sm text-gray-500">
        Listed by <span className="font-medium text-gray-800">{listing.seller.display_name}</span>
      </p>

      {isOwner && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-400 mb-3 uppercase tracking-wide font-medium">
            Seller Controls
          </p>
          <div className="flex flex-wrap gap-2">
            {listing.status === "active" && (
              <button
                onClick={() => changeStatus("pending_viewing")}
                className="px-3 py-1.5 text-sm border border-yellow-400 text-yellow-700 rounded-lg hover:bg-yellow-50"
              >
                Mark as Pending Viewing
              </button>
            )}
            {listing.status !== "sold" && (
              <button
                onClick={() => changeStatus("sold")}
                className="px-3 py-1.5 text-sm border border-gray-400 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Mark as Sold
              </button>
            )}
            {listing.status !== "active" && (
              <button
                onClick={() => changeStatus("active")}
                className="px-3 py-1.5 text-sm border border-blue-400 text-blue-700 rounded-lg hover:bg-blue-50"
              >
                Reactivate
              </button>
            )}
            <Link
              href={`/listings/${listing.id}/edit`}
              className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Edit
            </Link>
            <button
              onClick={handleDelete}
              className="px-3 py-1.5 text-sm border border-red-300 text-red-600 rounded-lg hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
