import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["ytmusic-api"],
  images: {
    dangerouslyAllowSVG: true,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Direct desktop query flags on root (`/?open=resume`, `/?desktop=1`, `/?shot=1`) open Manish XP directly
        {
          source: "/",
          has: [{ type: "query", key: "open" }],
          destination: "/xp.html",
        },
        {
          source: "/",
          has: [{ type: "query", key: "desktop" }],
          destination: "/xp.html",
        },
        {
          source: "/",
          has: [{ type: "query", key: "shot" }],
          destination: "/xp.html",
        },
        // Default root `/` and `/room` open the 3D dusk bedroom with the CRT computer
        {
          source: "/",
          destination: "/room/index.html",
        },
        {
          source: "/room",
          destination: "/room/index.html",
        },
        // Personalized company recruiter links (`/hi/keyence`, `/for/keyence`, etc.)
        {
          source: "/hi/:slug",
          destination: "/room/index.html",
        },
        {
          source: "/for/:slug",
          destination: "/room/index.html",
        },
        // Full-screen Manish XP 3D grass-hill desktop
        {
          source: "/xp",
          destination: "/xp.html",
        },
        {
          source: "/desktop",
          destination: "/xp.html",
        },
      ],
    };
  },
};

export default nextConfig;
