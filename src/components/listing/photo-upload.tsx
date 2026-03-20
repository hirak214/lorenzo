"use client";

import { useCallback } from "react";
import { useUploadThing } from "@/lib/uploadthing-helpers";

interface PhotoUploadProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxPhotos: number;
}

export function PhotoUpload({ images, onChange, maxPhotos }: PhotoUploadProps) {
  const { startUpload, isUploading } = useUploadThing("listingImage");

  const handleUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (!files.length) return;

      const remaining = maxPhotos - images.length;
      const toUpload = files.slice(0, remaining);

      const res = await startUpload(toUpload);
      if (res) {
        const urls = res.map((r) => r.ufsUrl);
        onChange([...images, ...urls]);
      }
    },
    [images, onChange, maxPhotos, startUpload]
  );

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="grid grid-cols-3 tablet:grid-cols-4 gap-space-3 mb-space-4">
        {images.map((url, i) => (
          <div key={url} className="relative aspect-square">
            <img
              src={url}
              alt={`Upload ${i + 1}`}
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => removeImage(i)}
              className="absolute top-1 right-1 w-5 h-5 bg-surface-overlay text-text-inverse text-[12px] flex items-center justify-center"
              aria-label={`Remove photo ${i + 1}`}
            >
              &times;
            </button>
            {i === 0 && (
              <div className="absolute bottom-1 left-1 text-[8px] bg-surface-overlay text-text-inverse px-1">
                Cover
              </div>
            )}
          </div>
        ))}

        {images.length < maxPhotos && (
          <label className="aspect-square border border-dashed border-border-default flex flex-col items-center justify-center cursor-pointer hover:border-border-strong transition-colors">
            <span className="text-[24px] text-text-tertiary mb-space-1">+</span>
            <span className="text-caption text-text-tertiary">
              {isUploading ? "Uploading..." : "Add Photo"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleUpload}
              className="hidden"
              disabled={isUploading}
            />
          </label>
        )}
      </div>
      <p className="text-caption text-text-tertiary">
        {images.length} / {maxPhotos} photos &middot; Max 2 MB each &middot; JPEG, PNG, WebP
      </p>
    </div>
  );
}
