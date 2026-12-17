import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // The scaffold enabled cacheComponents; we turn it off so pages that read
  // cookies (every page here) render dynamically without Suspense boundaries.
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
