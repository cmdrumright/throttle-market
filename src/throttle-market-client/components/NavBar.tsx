"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { getStoredUserId } from "@/lib/api";
import { signOut } from "@/lib/auth";

export default function NavBar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const onMap = pathname.startsWith("/map");

  return (
    <nav className="h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-4 z-50 relative">
      <Link href="/map" className="font-bold text-lg tracking-tight text-gray-900 mr-auto">
        ThrottleMarket
      </Link>

      <Link
        href={onMap ? "/listings" : "/map"}
        className="text-sm text-gray-600 hover:text-gray-900 font-medium"
      >
        {onMap ? "List View" : "Map View"}
      </Link>

      <Link
        href="/listings/new"
        className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 font-medium"
      >
        + New Listing
      </Link>

      <div className="relative">
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 hover:bg-gray-200"
          aria-label="User menu"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-sm">
            <Link
              href={`/listings?seller=${getStoredUserId() ?? ""}`}
              className="block px-4 py-2 text-gray-700 hover:bg-gray-50"
              onClick={() => setMenuOpen(false)}
            >
              My Listings
            </Link>
            <Link
              href="/saved"
              className="block px-4 py-2 text-gray-700 hover:bg-gray-50"
              onClick={() => setMenuOpen(false)}
            >
              Saved Listings
            </Link>
            <hr className="my-1 border-gray-100" />
            <button
              onClick={() => { setMenuOpen(false); signOut(); }}
              className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50"
            >
              Log Out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
