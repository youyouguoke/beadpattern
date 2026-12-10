import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";

export const dynamic = "force-dynamic";

const SITE_URL = "https://beadpatternai.com";
const PAGE_URL = `${SITE_URL}/generate`;

export const metadata: Metadata = {
  title: "AI Bead Pattern Generator (Coming Soon) | BeadPatternAI",
  description: "Our AI bead pattern generator is currently under development and temporarily unavailable. Browse 300+ free printable Perler bead patterns in the meantime.",
  keywords: ["AI bead pattern generator", "perler bead AI", "generate fuse bead patterns", "pixel art generator", "bead pattern maker"],
  openGraph: {
    title: "AI Bead Pattern Generator | BeadPatternAI",
    description: "Our AI bead pattern generator is currently under development and temporarily unavailable. Browse 300+ free printable Perler bead patterns in the meantime.",
    url: PAGE_URL,
    siteName: "BeadPatternAI",
    type: "website",
    },
    twitter: {
    card: "summary_large_image",
    title: "AI Bead Pattern Generator (Coming Soon) | BeadPatternAI",
    description: "Our AI bead pattern generator is currently under development and temporarily unavailable. Browse 300+ free printable Perler bead patterns in the meantime.",
  },
  alternates: { canonical: PAGE_URL },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Generate", item: PAGE_URL },
  ],
};

export default function GeneratePage() {
  return (
    <main className="min-h-screen bg-surface">
      <JsonLd data={breadcrumbSchema} />
      <div className="max-w-[1280px] mx-auto px-4 md:px-12 py-8 pt-28">
        <nav className="text-body-sm text-on-surface-variant mb-6">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-on-surface">Generate</span>
        </nav>

        <section className="max-w-3xl mx-auto text-center space-y-6 py-12 md:py-20">
          <div className="w-20 h-20 bg-secondary-container rounded-full flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-4xl text-primary">construction</span>
          </div>
          <div className="inline-block bg-surface-container-high text-on-surface-variant px-4 py-1.5 rounded-full font-label-sm">
            Under Development
          </div>
          <h1 className="font-quicksand font-bold text-headline-lg md:text-display-sm text-on-surface">
            AI Bead Pattern Generator
          </h1>
          <p className="font-body-lg text-on-surface-variant max-w-xl mx-auto">
            This feature is currently under development and temporarily unavailable.
            We are working hard to bring you custom AI-generated bead charts soon.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Link
              href="/patterns"
              className="bg-primary text-on-primary px-6 py-3 rounded-xl font-label-sm hover:bg-primary-container hover:text-on-primary-container transition-colors flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">grid_on</span>
              Browse Free Patterns
            </Link>
            <Link
              href="/"
              className="bg-surface-container text-on-surface px-6 py-3 rounded-xl font-label-sm hover:bg-secondary-container transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
