import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Lets the end-to-end walk run on 127.0.0.1 with its own storage, apart from the owner's preview on localhost.
  allowedDevOrigins: ["127.0.0.1"],
  // No developer badge over the screens the owner reviews.
  devIndicators: false,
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
