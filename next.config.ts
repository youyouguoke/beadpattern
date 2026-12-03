import type { NextConfig } from "next";

const adminApiUrl = process.env.NEXT_PUBLIC_ADMIN_API_URL || "http://localhost:8787";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-98e050954fa34ccebe6d2e8911f520a3.r2.dev",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.r2.dev",
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/admin/:path*",
        destination: `${adminApiUrl}/api/admin/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      // Merged duplicate collections (unpublished, zero patterns) → canonical themes
      { source: "/collection/flower-collection", destination: "/collection/flower-perler-bead-patterns", permanent: true },
      { source: "/collection/gaming-collection", destination: "/collection/gaming-perler-bead-patterns", permanent: true },
      { source: "/collection/kawaii-collection", destination: "/collection/kawaii-perler-bead-patterns", permanent: true },
      { source: "/collection/nature-collection", destination: "/collection/nature-perler-bead-patterns", permanent: true },
      { source: "/collection/rainbow-collection", destination: "/collection/rainbow-perler-bead-patterns", permanent: true },
      { source: "/collection/retro-collection", destination: "/collection/retro-perler-bead-patterns", permanent: true },
      { source: "/collection/valentine-collection", destination: "/collection/heart-perler-bead-patterns", permanent: true },
      // Legacy plural URLs (pre-fix sitemap) → singular routes
      { source: "/collections/:slug", destination: "/collection/:slug", permanent: true },
      { source: "/categories/:slug", destination: "/category/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
