"use client";

import { useState } from "react";
import type { Pattern, PatternDetail as PatternDetailType } from "@/types";
import PatternGallery from "./PatternGallery";
import PatternInfoCard from "./PatternInfoCard";
import PatternGrid from "./PatternGrid";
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
        </div>
      </div>

      {!pattern.hasOriginalChart && (
        <section>
          <PatternGrid pattern={pattern} />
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
