"use client";

import Image from "next/image";
import { useState } from "react";
import type { Photo } from "@/types";

export default function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState(0);

  if (!photos.length) {
    return (
      <div className="w-full h-72 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
        No photos
      </div>
    );
  }

  return (
    <div>
      <div className="relative w-full h-80 bg-gray-100 rounded-lg overflow-hidden">
        <Image
          src={photos[active].url}
          alt={`Photo ${active + 1}`}
          fill
          className="object-cover"
          priority={active === 0}
        />
      </div>
      {photos.length > 1 && (
        <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
          {photos.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setActive(i)}
              className={`flex-shrink-0 w-16 h-14 rounded overflow-hidden border-2 ${
                i === active ? "border-blue-500" : "border-transparent"
              }`}
            >
              <Image
                src={p.url}
                alt={`Thumbnail ${i + 1}`}
                width={64}
                height={56}
                className="object-cover w-full h-full"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
