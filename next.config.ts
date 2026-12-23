import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: __dirname },
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    // Repair is not offered. Old addresses lead to the matching installation page.
    return [
      { source: "/electrical-repair", destination: "/electrical-installation", permanent: true },
      { source: "/ro-repair-servicing", destination: "/ro-installation", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
