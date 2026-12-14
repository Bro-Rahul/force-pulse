import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Let phones/tablets on the local network load dev JS (e.g. http://192.168.0.113:3000).
  // Without this, Next blocks the scripts and the page never hydrates (menus, filters do nothing).
  allowedDevOrigins: ["192.168.*.*"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
