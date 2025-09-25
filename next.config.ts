import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // ensures Vercel can serve the build

  images: {
    domains: ["images.unsplash.com", "randomuser.me","picsum.photos"],
  },

  // Optional: fallback for SPA-style routing
  async rewrites() {
    return [
      {
        source: "/(.*)",
        destination: "/",
      },
    ];
  },
};

export default nextConfig;
