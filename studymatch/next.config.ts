import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Follow the laptop's current Wi-Fi/hotspot IP when the dev server starts.
  allowedDevOrigins: process.env.NODE_ENV === "development"
    ? Object.values(networkInterfaces())
        .flatMap(interfaces => interfaces ?? [])
        .filter(network => network.family === "IPv4" && !network.internal)
        .map(network => network.address)
    : [],
  async redirects() {
    return [
      { source: "/like", destination: "/matches", permanent: false },
      { source: "/interests", destination: "/matches", permanent: false },
    ];
  },
  /* config options here */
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
