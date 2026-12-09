"use client";

import { useState } from "react";
import type { Pattern, PatternDetail as PatternDetailType } from "@/types";
import PatternGallery from "./PatternGallery";
import PatternInfoCard from "./PatternInfoCard";
import PatternGrid from "./PatternGrid";
import PatternColorKey from "./PatternColorKey";
import PatternAbout from "./PatternAbout";
import PatternSteps from "./PatternSteps";
import PatternFaq from "./PatternFaq";
import GenerateSimilar from "./GenerateSimilar";
import ShareCard from "./ShareCard";
import RelatedPatterns from "./RelatedPatterns";
import PatternInternalLinks from "./PatternInternalLinks";
import { downloadPng, downloadPdf } from "@/lib/downloads";

interface PatternPageClientProps {
  slug: string;
  pattern: PatternDetailType;
  related: Pattern[];
  relatedImages: Record<string, { type: "image" | "svg"; src: string; svg?: string }>;
  finishedImage: { type: "image" | "svg"; src: string; svg?: string };
}

export default function PatternPageClient({
  slug,
  pattern,
  related,
  relatedImages,
  finishedImage,
}: PatternPageClientProps) {
  const [selectedSize, setSelectedSize] = useState(1);

  const downloadOriginalImage = () => {
    const img = finishedImage?.type === "image"
      ? finishedImage.src || pattern.finishedImage || pattern.coverImage
      : pattern.finishedImage || pattern.coverImage;
    if (!img) return;
    if (img.startsWith("data:image/svg+xml")) {
      const link = document.createElement("a");
      link.href = img;
      link.download = `${pattern.title.replace(/\s+/g, "-").toLowerCase()}.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    fetch(img, { mode: "cors", credentials: "omit" })
      .then((res) => res.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${pattern.title.replace(/\s+/g, "-").toLowerCase()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      })
      .catch(() => window.open(img, "_blank"));
  };

  const handleDownloadPNG = () => {
    // chart 模式：原图即图纸，直接下载用户上传的原图，不走后端渲染
    if (pattern.hasOriginalChart) {
      downloadOriginalImage();
      return;
    }
    downloadPng(slug, selectedSize).catch(downloadOriginalImage);
  };

  const handleDownloadPDF = () => {
    downloadPdf(slug, selectedSize).catch(() => null);
  };

  const makerTipsCard = (
    <div className="bg-surface-container-lowest rounded-[24px] p-6 shadow-sm border border-outline-variant/20">
      <h2 className="font-quicksand font-bold text-headline-md text-on-surface mb-6">Maker Tips</h2>
      <div className="space-y-6">
        {[
          {
            icon: "iron",
            title: "Ironing Instructions",
            body: "Use medium heat and parchment paper. Iron in circular motions for 20-30 seconds.",
            color: "bg-primary-container text-on-primary-container",
          },
          {
            icon: "inventory_2",
            title: "Bead Storage",
            body: "Sort colors beforehand to save time and avoid mistakes during assembly.",
            color: "bg-secondary-container text-on-secondary-container",
          },
          {
            icon: "frame_inspect",
            title: "Framing Your Work",
            body: "This design fits perfectly in a standard shadow box frame for display.",
            color: "bg-tertiary-fixed text-on-tertiary-fixed",
          },
        ].map((tip) => (
          <div key={tip.title} className="flex gap-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${tip.color}`}>
              <span className="material-symbols-outlined">{tip.icon}</span>
            </div>
            <div>
              <h4 className="font-bold text-on-surface">{tip.title}</h4>
              <p className="text-body-sm text-on-surface-variant">{tip.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-8 items-start">
        <div className="space-y-6 min-w-0">
          <PatternGallery pattern={pattern} finishedImage={finishedImage} chartMode={pattern.hasOriginalChart} />
        </div>

        <div className="space-y-6 min-w-0">
          <PatternInfoCard
            pattern={pattern}
            onDownloadPDF={handleDownloadPDF}
            onDownloadPNG={handleDownloadPNG}
            selectedSize={selectedSize}
            onSelectSize={setSelectedSize}
          />
          {pattern.hasOriginalChart && (
            <>
              <PatternColorKey pattern={pattern} />
              {makerTipsCard}
            </>
          )}
        </div>
      </div>

      {!pattern.hasOriginalChart && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <PatternGrid pattern={pattern} />
          </div>
          <div className="space-y-6">
            <PatternColorKey pattern={pattern} />
            {makerTipsCard}
          </div>
        </section>
      )}

      <div className="space-y-12">
        <PatternAbout pattern={pattern} />
        <PatternSteps steps={pattern.steps} />
        <PatternFaq faqs={pattern.faqs} />
        <PatternInternalLinks pattern={pattern} />
        <GenerateSimilar title={pattern.title} />
        <ShareCard pattern={pattern} />
        <RelatedPatterns patterns={related} images={relatedImages} />
      </div>
    </div>
  );
}
