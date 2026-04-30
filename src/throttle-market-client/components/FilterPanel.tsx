"use client";

import { BIKE_TYPES, COLORS, CONDITIONS, type ListingFilters } from "@/types";

interface Props {
  filters: ListingFilters;
  onChange: (filters: ListingFilters) => void;
}

export default function FilterPanel({ filters, onChange }: Props) {
  function set(key: keyof ListingFilters, value: string | number | undefined) {
    onChange({ ...filters, [key]: value || undefined });
  }

  function clear() {
    onChange({});
  }

  return (
    <aside className="w-52 flex-shrink-0 space-y-4 text-sm">
      <div>
        <label className="block text-gray-600 font-medium mb-1">Make</label>
        <input
          className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
          placeholder="Any"
          value={filters.make ?? ""}
          onChange={(e) => set("make", e.target.value)}
        />
      </div>

      <div>
        <label className="block text-gray-600 font-medium mb-1">Model</label>
        <input
          className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
          placeholder="Any"
          value={filters.model ?? ""}
          onChange={(e) => set("model", e.target.value)}
        />
      </div>

      <div>
        <label className="block text-gray-600 font-medium mb-1">Year</label>
        <div className="flex gap-1 items-center">
          <input
            type="number"
            className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
            placeholder="Min"
            value={filters.year_min ?? ""}
            onChange={(e) => set("year_min", e.target.value ? Number(e.target.value) : undefined)}
          />
          <span className="text-gray-400">–</span>
          <input
            type="number"
            className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
            placeholder="Max"
            value={filters.year_max ?? ""}
            onChange={(e) => set("year_max", e.target.value ? Number(e.target.value) : undefined)}
          />
        </div>
      </div>

      <div>
        <label className="block text-gray-600 font-medium mb-1">Price ($)</label>
        <div className="flex gap-1 items-center">
          <input
            type="number"
            className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
            placeholder="Min"
            value={filters.price_min ?? ""}
            onChange={(e) => set("price_min", e.target.value ? Number(e.target.value) : undefined)}
          />
          <span className="text-gray-400">–</span>
          <input
            type="number"
            className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
            placeholder="Max"
            value={filters.price_max ?? ""}
            onChange={(e) => set("price_max", e.target.value ? Number(e.target.value) : undefined)}
          />
        </div>
      </div>

      <div>
        <label className="block text-gray-600 font-medium mb-1">Mileage</label>
        <div className="flex gap-1 items-center">
          <input
            type="number"
            className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
            placeholder="Min"
            value={filters.mileage_min ?? ""}
            onChange={(e) => set("mileage_min", e.target.value ? Number(e.target.value) : undefined)}
          />
          <span className="text-gray-400">–</span>
          <input
            type="number"
            className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
            placeholder="Max"
            value={filters.mileage_max ?? ""}
            onChange={(e) => set("mileage_max", e.target.value ? Number(e.target.value) : undefined)}
          />
        </div>
      </div>

      <div>
        <label className="block text-gray-600 font-medium mb-1">Bike Type</label>
        <select
          className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
          value={filters.bike_type ?? ""}
          onChange={(e) => set("bike_type", e.target.value)}
        >
          <option value="">Any</option>
          {BIKE_TYPES.map((bt) => (
            <option key={bt.value} value={bt.value}>{bt.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-gray-600 font-medium mb-1">Color</label>
        <select
          className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
          value={filters.color ?? ""}
          onChange={(e) => set("color", e.target.value)}
        >
          <option value="">Any</option>
          {COLORS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-gray-600 font-medium mb-1">Condition</label>
        <select
          className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm"
          value={filters.condition ?? ""}
          onChange={(e) => set("condition", e.target.value)}
        >
          <option value="">Any</option>
          {CONDITIONS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      <button
        onClick={clear}
        className="w-full text-sm text-gray-500 underline text-left"
      >
        Clear Filters
      </button>
    </aside>
  );
}
