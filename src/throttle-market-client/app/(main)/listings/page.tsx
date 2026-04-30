"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { getListings } from "@/lib/api";
import type { Listing, ListingFilters, PaginatedResponse } from "@/types";
import FilterPanel from "@/components/FilterPanel";
import ListingCard from "@/components/ListingCard";

export default function ListingsPage() {
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<ListingFilters>(() => {
    const seller = searchParams.get("seller");
    return seller ? { seller: Number(seller) } : {};
  });
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [data, setData] = useState<PaginatedResponse<Listing> | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (f: ListingFilters, p: number) => {
    setLoading(true);
    try {
      const res = await getListings(f, p);
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(filters, page);
  }, [filters, page, load]);

  function handleFilterChange(f: ListingFilters) {
    setFilters(f);
    setPage(1);
  }

  return (
    <div className="flex gap-6 p-6 max-w-6xl mx-auto">
      {/* Sidebar — hidden on mobile unless toggled */}
      <div className={`${filtersOpen ? "block" : "hidden"} md:block`}>
        <FilterPanel filters={filters} onChange={(f) => { handleFilterChange(f); setFiltersOpen(false); }} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500">
            {data ? `${data.count} listing${data.count !== 1 ? "s" : ""}` : ""}
          </p>
          <button
            className="md:hidden text-sm border border-gray-300 rounded-lg px-3 py-1.5 text-gray-600 hover:bg-gray-50"
            onClick={() => setFiltersOpen((o) => !o)}
          >
            {filtersOpen ? "Hide Filters" : "Filters"}
          </button>
        </div>

        {loading && (
          <p className="text-gray-400 text-sm">Loading…</p>
        )}

        {!loading && data?.results.length === 0 && (
          <p className="text-gray-400 text-sm">No listings match your filters.</p>
        )}

        <div className="space-y-3">
          {data?.results.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>

        {data && (data.next || data.previous) && (
          <div className="flex justify-between mt-6">
            <button
              disabled={!data.previous}
              onClick={() => setPage((p) => p - 1)}
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              Previous
            </button>
            <button
              disabled={!data.next}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
