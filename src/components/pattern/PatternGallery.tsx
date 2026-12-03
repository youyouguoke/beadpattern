"use client";

import { useState } from "react";
import type { Pattern } from "@/types";

interface PatternGalleryProps {
  pattern: Pattern;
  finishedImage: { type: "image" | "svg"; src: string; svg?: string } | null;
  /** chartMode: the image IS the bead chart — single chart area with zoom + coordinates */
  chartMode?: boolean;
}

const ROW_LABELS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const ZOOM_LEVELS = [1, 1.5, 2, 3];

export default function PatternGallery({ pattern, finishedImage, chartMode = false }: PatternGalleryProps) {
  const [zoomIdx, setZoomIdx] = useState(0);
  const src = finishedImage?.type === "image"
    ? finishedImage.src || pattern.finishedImage || pattern.coverImage
    : pattern.finishedImage || pattern.coverImage;

  if (chartMode) {
    const cols = pattern.gridData?.[0]?.length ?? 34;
    const rows = pattern.gridData?.length ?? 34;
    const scale = ZOOM_LEVELS[zoomIdx];
    const colNumbers = Array.from({ length: cols }, (_, i) => i + 1);
    const rowLabels = ROW_LABELS.slice(0, rows).split("");

    return (
      <div className="rounded-[24px] overflow-hidden shadow-2xl relative bg-white border border-outline-variant/20">
        <div className="absolute top-4 left-4 z-10">
          <span className="bg-secondary-container text-on-secondary-container px-4 py-1 rounded-full font-label-sm shadow-sm">
            Featured Design
          </span>
        </div>

        <div className="absolute top-4 right-4 z-10 flex gap-2">
          <button
            type="button"
            onClick={() => setZoomIdx((i) => Math.max(0, i - 1))}
            disabled={zoomIdx === 0}
            className="w-9 h-9 rounded-full bg-surface-container-high/90 text-on-surface flex items-center justify-center disabled:opacity-40 hover:bg-surface-container-high transition-colors"
            aria-label="Zoom out"
          >
            <span className="material-symbols-outlined text-[20px]">zoom_out</span>
          </button>
          <button
            type="button"
            onClick={() => setZoomIdx((i) => Math.min(ZOOM_LEVELS.length - 1, i + 1))}
            disabled={zoomIdx === ZOOM_LEVELS.length - 1}
            className="w-9 h-9 rounded-full bg-surface-container-high/90 text-on-surface flex items-center justify-center disabled:opacity-40 hover:bg-surface-container-high transition-colors"
            aria-label="Zoom in"
          >
            <span className="material-symbols-outlined text-[20px]">zoom_in</span>
          </button>
        </div>

        <div className="overflow-auto max-h-[85vh]">
          <div style={{ width: `${scale * 100}%` }} className="flex">
            {/* row labels (left) */}
            <div className="flex flex-col w-7 flex-shrink-0 self-stretch pt-5">
              {rowLabels.map((l, i) => (
                <div
                  key={i}
                  className="flex-1 flex items-center justify-center text-[10px] text-on-surface-variant font-label-sm select-none"
                >
                  {l}
                </div>
              ))}
            </div>
            <div className="flex-1 min-w-0">
              {/* column numbers (top) */}
              <div className="flex h-5">
                {colNumbers.map((n) => (
                  <div
                    key={n}
                    className="flex-1 flex items-center justify-center text-[10px] text-on-surface-variant font-label-sm select-none"
                  >
                    {n}
                  </div>
                ))}
              </div>
              <img
                data-print-finished
                className="w-full h-auto block object-contain"
                style={{ imageRendering: scale > 1 ? "pixelated" : "auto" }}
                alt={`${pattern.title} perler bead chart, ${cols} by ${rows} grid`}
                src={src}
              />
            </div>
          </div>
        </div>

        <div className="absolute bottom-4 right-4 z-10 pointer-events-none">
          <span className="bg-surface-container-high/90 text-on-surface px-3 py-1.5 rounded-full font-label-sm">
            {cols} × {rows} Grid
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[24px] overflow-hidden shadow-2xl relative group bg-surface-container-low">
      <div className="absolute top-4 left-4 z-10">
        <span className="bg-secondary-container text-on-secondary-container px-4 py-1 rounded-full font-label-sm shadow-sm">
          Featured Design
        </span>
      </div>

      {finishedImage?.type === "svg" ? (
        <div
          className="w-full h-full min-h-[400px] md:min-h-[560px] flex items-center justify-center p-6"
          dangerouslySetInnerHTML={{ __html: finishedImage.svg || "" }}
        />
      ) : (
        <img
          data-print-finished
          className="w-full h-full min-h-[400px] md:min-h-[560px] object-cover transition-transform duration-700 group-hover:scale-105"
          alt={`Finished perler bead ${pattern.title}`}
          src={src}
        />
      )}
    </div>
  );
}
