import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // Legacy URLs from the previous purviaero.com site
    return [
      { source: "/rfq", destination: "/contact", permanent: true },
      { source: "/quote", destination: "/contact", permanent: true },
    ];
  },
};

export default nextConfig;
