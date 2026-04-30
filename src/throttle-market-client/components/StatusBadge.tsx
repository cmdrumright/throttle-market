import type { ListingStatus } from "@/types";

const CONFIG: Record<ListingStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-blue-100 text-blue-800" },
  pending_viewing: { label: "Pending Viewing", className: "bg-yellow-100 text-yellow-800" },
  sold: { label: "Sold", className: "bg-gray-200 text-gray-600" },
};

export default function StatusBadge({ status }: { status: ListingStatus }) {
  const { label, className } = CONFIG[status];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
