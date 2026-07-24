import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Ebook files (PDF/EPUB) uploaded from the admin panel can be large.
      bodySizeLimit: "25mb",
    },
  },
};

export default nextConfig;
