"use client";

import { useState } from "react";

interface PhotoGalleryProps {
  images: string[];
  title: string;
}

export function PhotoGallery({ images, title }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="h-[300px] tablet:h-[420px] bg-surface-elevated flex items-center justify-center text-caption text-text-tertiary tracking-[1px]">
        No photos
      </div>
    );
  }

  return (
    <>
      {/* Desktop: 2:1 grid */}
      <div className="hidden tablet:grid grid-cols-[2fr_1fr] gap-[2px] h-[420px]">
        <div className="overflow-hidden cursor-pointer">
          <img
            src={images[0]}
            alt={`${title} photo 1 of ${images.length}`}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="grid grid-rows-2 gap-[2px]">
          {images.slice(1, 3).map((img, i) => (
            <div key={i} className="overflow-hidden cursor-pointer relative">
              <img
                src={img}
                alt={`${title} photo ${i + 2} of ${images.length}`}
                className="w-full h-full object-cover"
              />
              {i === 1 && images.length > 3 && (
                <div className="absolute bottom-3 right-3 text-caption tracking-[1px] px-space-3 py-[4px] bg-surface-overlay text-text-inverse">
                  +{images.length - 3} photos
                </div>
              )}
            </div>
          ))}
          {images.length === 1 && (
            <div className="bg-surface-elevated flex items-center justify-center text-caption text-text-tertiary">
              1 photo
            </div>
          )}
        </div>
      </div>

      {/* Mobile: carousel */}
      <div className="tablet:hidden relative h-[260px]">
        <img
          src={images[activeIndex]}
          alt={`${title} photo ${activeIndex + 1} of ${images.length}`}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-3 right-4 text-caption tracking-[1px] px-space-3 py-[4px] bg-surface-overlay text-text-inverse">
          {activeIndex + 1} / {images.length}
        </div>
        {images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-[6px]">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={`w-[6px] h-[6px] rounded-full ${
                  i === activeIndex ? "bg-white" : "bg-white/40"
                }`}
                aria-label={`Go to photo ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
