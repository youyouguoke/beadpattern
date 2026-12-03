"use client";

import { useState } from "react";
import type { Pattern } from "@/types";

interface PatternGalleryProps {
  pattern: Pattern;
  finishedImage: { type: "image" | "svg"; src: string; svg?: string } | null;
  /** chartMode: the image IS the bead chart — show it uncropped on white, click to zoom */
  chartMode?: boolean;
}

export default function PatternGallery({ pattern, finishedImage, chartMode = false }: PatternGalleryProps) {
  const [zoomed, setZoomed] = useState(false);
  const src = finishedImage?.type === "image"
    ? finishedImage.src || pattern.finishedImage || pattern.coverImage
    : pattern.finishedImage || pattern.coverImage;

  if (chartMode) {
    return (
      <>
        <div className="rounded-[24px] overflow-hidden shadow-2xl relative bg-white border border-outline-variant/20">
          <div className="absolute top-4 left-4 z-10">
            <span className="bg-secondary-container text-on-secondary-container px-4 py-1 rounded-full font-label-sm shadow-sm">
              Bead Chart
            </span>
          </div>
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="block w-full cursor-zoom-in"
            aria-label={`Zoom ${pattern.title} bead chart`}
          >
            <img
              data-print-finished
              className="w-full h-auto object-contain"
              alt={`${pattern.title} perler bead chart`}
              src={src}
            />
          </button>
          <div className="absolute bottom-4 right-4 z-10">
            <span className="bg-surface-container-high/90 text-on-surface px-3 py-1.5 rounded-full font-label-sm flex items-center gap-1">
              <span className="material-symbols-outlined text-[18px]">zoom_in</span>
              Click to zoom
            </span>
          </div>
        </div>

        {zoomed && (
          <div
            className="fixed inset-0 z-50 bg-black/90 overflow-auto cursor-zoom-out"
            onClick={() => setZoomed(false)}
            role="dialog"
            aria-label={`${pattern.title} bead chart full size`}
          >
            <div className="min-h-full flex items-center justify-center p-4">
              <img
                className="max-w-none w-auto"
                style={{ maxHeight: "none", width: "min(95vw, 95vh)" }}
                alt={`${pattern.title} perler bead chart full size`}
                src={src}
              />
            </div>
            <button
              type="button"
              className="fixed top-4 right-4 bg-white/90 text-on-surface rounded-full w-10 h-10 flex items-center justify-center"
              aria-label="Close zoom"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        )}
      </>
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
