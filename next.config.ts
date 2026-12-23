import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Lets the end-to-end walk run on 127.0.0.1 with its own storage, apart from the owner's preview on localhost.
  // The Mac's own addresses on the home Wi-Fi, so an iPhone on the same network can open the preview. Local network only: nothing is deployed or tunnelled.
  allowedDevOrigins: ["127.0.0.1", "192.168.1.26", "192.168.1.*", "keyans-MacBook-Pro.local"],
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
