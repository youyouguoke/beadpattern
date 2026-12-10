"use client";

import Link from "next/link";

const HERO_IMAGE = "https://pub-98e050954fa34ccebe6d2e8911f520a3.r2.dev/assets/home-hero.jpg";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-surface-container-lowest">
      {/* Decorative background blobs */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-secondary-container/20 rounded-full blur-3xl -z-0" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-primary-container/20 rounded-full blur-3xl -z-0" />

      <div className="container-main relative z-10 pt-16 pb-24">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          {/* Left: copy */}
          <div className="lg:w-1/2 space-y-stack-md">
            <h1 className="font-quicksand text-headline-xl text-primary max-w-md">
              Cute Perler Bead Patterns
            </h1>

            <p className="font-plus-jakarta text-body-lg text-on-surface-variant max-w-lg">
              Discover printable fuse bead patterns for animals, food, kawaii characters and pixel art. Join our community of makers today.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <Link
                href="/patterns"
                className="bg-primary text-on-primary px-8 py-4 rounded-full font-label-md hover:shadow-lg transition-all flex items-center gap-2"
              >
                Browse Patterns
                <span className="material-symbols-outlined text-lg">arrow_forward</span>
              </Link>
              <Link
                href="/collections"
                className="border-2 border-primary text-primary px-8 py-4 rounded-full font-label-md hover:bg-primary/5 transition-all"
              >
                Explore Collections
              </Link>
            </div>
          </div>

          {/* Right: single hero image */}
          <div className="lg:w-1/2 w-full">
            <div className="rounded-3xl overflow-hidden shadow-xl bg-surface-container-low border border-outline-variant/20">
              <img
                src={HERO_IMAGE}
                alt="Perler bead artwork showcase"
                className="w-full h-auto block object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
