import type { NextConfig } from "next";

// React Refresh needs eval in development only. Production keeps the strict
// script policy; allowing it there would weaken the app for no benefit.
const isDevelopment = process.env.NODE_ENV !== "production";
const scriptSrc = `'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com`;

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  async redirects() {
    return [
      { source: "/home", destination: "/", permanent: true },
      { source: "/booking", destination: "/book", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains; preload" },
          { key: "Content-Security-Policy", value: `default-src 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://images.unsplash.com https://www.google-analytics.com; font-src 'self' data:; connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com; form-action 'self'; upgrade-insecure-requests` },
        ],
      },
    ];
  },
  images: {
    qualities: [60, 70, 72, 75, 82],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
    formats: ["image/avif", "image/webp"],
    // Small phones should receive small files, not a 640px+ image scaled down.
    // imageSizes must stay below the smallest device size.
    deviceSizes: [320, 480, 640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [32, 48, 64, 96, 128, 256],
    // Optimized remote photos are effectively immutable; cache them on the CDN.
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },
  // Enable React strict mode for better error detection
  reactStrictMode: true,
};

export default nextConfig;
