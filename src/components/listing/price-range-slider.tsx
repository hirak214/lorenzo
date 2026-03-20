"use client";

import { useCallback, useMemo } from "react";
import { formatPrice } from "@/lib/utils";

interface PriceRangeSliderProps {
  prices: number[];
  min: number;
  max: number;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  bucketCount?: number;
}

export function PriceRangeSlider({
  prices,
  min,
  max,
  onMinChange,
  onMaxChange,
  bucketCount = 12,
}: PriceRangeSliderProps) {
  const dataMin = useMemo(() => Math.min(...prices), [prices]);
  const dataMax = useMemo(() => Math.max(...prices), [prices]);

  // If all prices are the same or no prices, don't render
  if (prices.length === 0 || dataMin === dataMax) return null;

  const range = dataMax - dataMin;
  const step = Math.max(1, Math.ceil(range / bucketCount));

  // Build histogram buckets
  const buckets = useMemo(() => {
    const b: number[] = new Array(bucketCount).fill(0);
    for (const p of prices) {
      const idx = Math.min(Math.floor((p - dataMin) / step), bucketCount - 1);
      b[idx]++;
    }
    return b;
  }, [prices, dataMin, step, bucketCount]);

  const maxBucket = Math.max(...buckets, 1);

  // Effective slider min/max — use data range
  const sliderMin = dataMin;
  const sliderMax = dataMax;
  const sliderStep = Math.max(1, Math.round(range / 100));

  // Current values (default to full range)
  const currentMin = min || sliderMin;
  const currentMax = max || sliderMax;

  const handleMinChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = Math.min(Number(e.target.value), currentMax - sliderStep);
      onMinChange(val <= sliderMin ? "" : String(val));
    },
    [currentMax, sliderStep, sliderMin, onMinChange]
  );

  const handleMaxChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = Math.max(Number(e.target.value), currentMin + sliderStep);
      onMaxChange(val >= sliderMax ? "" : String(val));
    },
    [currentMin, sliderStep, sliderMax, onMaxChange]
  );

  // Calculate which buckets are in range
  const isBucketInRange = (idx: number): boolean => {
    const bucketStart = dataMin + idx * step;
    const bucketEnd = bucketStart + step;
    return bucketEnd > currentMin && bucketStart < currentMax;
  };

  return (
    <div className="select-none">
      {/* Histogram */}
      <div className="flex items-end gap-[2px] h-[48px] mb-space-2">
        {buckets.map((count, i) => {
          const height = count === 0 ? 2 : Math.max(4, (count / maxBucket) * 48);
          const inRange = isBucketInRange(i);
          return (
            <div
              key={i}
              className="flex-1 rounded-t-[1px] transition-colors duration-150"
              style={{
                height: `${height}px`,
                backgroundColor: inRange
                  ? "var(--color-accent-brass)"
                  : "var(--color-accent-brass-muted)",
              }}
            />
          );
        })}
      </div>

      {/* Dual range slider */}
      <div className="relative h-[20px]">
        {/* Track background */}
        <div className="absolute top-[9px] left-0 right-0 h-[2px] bg-border-default" />
        {/* Active track */}
        <div
          className="absolute top-[9px] h-[2px]"
          style={{
            left: `${((currentMin - sliderMin) / (sliderMax - sliderMin)) * 100}%`,
            right: `${100 - ((currentMax - sliderMin) / (sliderMax - sliderMin)) * 100}%`,
            backgroundColor: "var(--color-accent-cardinal)",
          }}
        />
        {/* Min thumb */}
        <input
          type="range"
          min={sliderMin}
          max={sliderMax}
          step={sliderStep}
          value={currentMin}
          onChange={handleMinChange}
          className="absolute inset-0 w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-[14px] [&::-webkit-slider-thumb]:h-[14px] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-cardinal [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-surface-primary [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-[14px] [&::-moz-range-thumb]:h-[14px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-accent-cardinal [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-surface-primary [&::-moz-range-thumb]:cursor-pointer"
          style={{ zIndex: currentMin > sliderMin + range * 0.5 ? 3 : 1 }}
        />
        {/* Max thumb */}
        <input
          type="range"
          min={sliderMin}
          max={sliderMax}
          step={sliderStep}
          value={currentMax}
          onChange={handleMaxChange}
          className="absolute inset-0 w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-[14px] [&::-webkit-slider-thumb]:h-[14px] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-cardinal [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-surface-primary [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-sm [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-[14px] [&::-moz-range-thumb]:h-[14px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-accent-cardinal [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-surface-primary [&::-moz-range-thumb]:cursor-pointer"
          style={{ zIndex: 2 }}
        />
      </div>

      {/* Min/Max labels */}
      <div className="flex justify-between mt-space-1">
        <span className="text-caption text-text-tertiary">
          {currentMin <= sliderMin ? formatPrice(sliderMin) : formatPrice(currentMin)}
        </span>
        <span className="text-caption text-text-tertiary">
          {currentMax >= sliderMax ? formatPrice(sliderMax) : formatPrice(currentMax)}
        </span>
      </div>
    </div>
  );
}
