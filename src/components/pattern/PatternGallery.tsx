"use client";

import { useState } from "react";
import type { Pattern } from "@/types";

interface PatternGalleryProps {
  pattern: Pattern;
  finishedImage: { type: "image" | "svg"; src: string; svg?: string } | null;
  /** chartMode: the image IS the bead chart — single chart area, click to fullscreen */
  chartMode?: boolean;
}

const ROW_LABELS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
/** blank margin cells around the design in the source image (not counted in rulers) */
const CHART_MARGIN = 1;

export default function PatternGallery({ pattern, finishedImage, chartMode = false }: PatternGalleryProps) {
  const [fullscreen, setFullscreen] = useState(false);
  const src = finishedImage?.type === "image"
    ? finishedImage.src || pattern.finishedImage || pattern.coverImage
    : pattern.finishedImage || pattern.coverImage;

  if (chartMode) {
    const cols = pattern.gridData?.[0]?.length ?? 32;
    const rows = pattern.gridData?.length ?? 32;
    const cellPct = 100 / (cols + CHART_MARGIN * 2);
    const colNumbers = Array.from({ length: cols }, (_, i) => i + 1);
    const rowLabels = ROW_LABELS.slice(0, rows).split("");
    const labelCls = "flex items-center justify-center text-[10px] text-on-surface-variant font-label-sm select-none";

    const chartImage = (pixelated: boolean) => (
      <img
        data-print-finished
        className="w-full h-auto block object-contain"
        style={pixelated ? { imageRendering: "pixelated" } : undefined}
        alt={`${pattern.title} perler bead chart, ${cols} by ${rows} grid`}
        src={src}
      />
    );

    return (
      <>
        <div className="rounded-[24px] overflow-hidden shadow-2xl relative bg-white border border-outline-variant/20">
          <div className="absolute top-4 left-4 z-10 pointer-events-none">
            <span className="bg-secondary-container text-on-secondary-container px-4 py-1 rounded-full font-label-sm shadow-sm">
              Featured Design
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFullscreen(true)}
            className="block w-full cursor-zoom-in"
            aria-label={`Enlarge ${pattern.title} bead chart`}
          >
            <div className="flex">
              {/* row labels: margin + rows + margin */}
              <div className="flex flex-col w-7 flex-shrink-0 self-stretch pt-5">
                <div style={{ height: `${cellPct}%` }} />
                {rowLabels.map((l, i) => (
                  <div key={i} className={labelCls} style={{ height: `${cellPct}%` }}>
                    {l}
                  </div>
                ))}
                <div style={{ height: `${cellPct}%` }} />
              </div>
              <div className="flex-1 min-w-0">
                {/* column numbers: margin + cols + margin */}
                <div className="flex h-5">
                  <div style={{ width: `${cellPct}%` }} />
                  {colNumbers.map((n) => (
                    <div key={n} className={labelCls} style={{ width: `${cellPct}%` }}>
                      {n}
                    </div>
                  ))}
                  <div style={{ width: `${cellPct}%` }} />
                </div>
                {chartImage(false)}
              </div>
            </div>
          </button>

          <div className="absolute bottom-4 right-4 z-10 pointer-events-none flex gap-2">
            <span className="bg-surface-container-high/90 text-on-surface px-3 py-1.5 rounded-full font-label-sm">
              {cols} × {rows} Grid
            </span>
            <span className="bg-surface-container-high/90 text-on-surface px-3 py-1.5 rounded-full font-label-sm flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">zoom_in</span>
              Click to enlarge
            </span>
          </div>
        </div>

        {fullscreen && (
          <div
            className="fixed inset-0 z-50 bg-black/95 cursor-zoom-out overflow-auto"
            onClick={() => setFullscreen(false)}
            role="dialog"
            aria-label={`${pattern.title} bead chart fullscreen`}
          >
            <div className="min-h-full flex items-center justify-center p-4">
              <img
                className="block object-contain"
                style={{
                  imageRendering: "pixelated",
                  width: "min(96vw, 96vh)",
                  height: "auto",
                }}
                alt={`${pattern.title} perler bead chart fullscreen`}
                src={src}
              />
            </div>
            <div className="fixed bottom-5 left-1/2 -translate-x-1/2 pointer-events-none">
              <span className="bg-white/15 text-white px-4 py-1.5 rounded-full font-label-sm flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">zoom_out</span>
                Click anywhere to close
              </span>
            </div>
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
