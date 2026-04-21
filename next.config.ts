import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = withNextIntl({
  allowedDevOrigins: ["192.168.43.201", "localhost:8081", "localhost:3000"],
  typescript: {
    // বিল্ডের সময় টাইপ এরর থাকলেও ইগনোর করবে
    ignoreBuildErrors: true,
  },
  // Standalone output ডকারের জন্য খুবই জরুরি
  output: "standalone",
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET,POST,PUT,PATCH,DELETE,OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization, X-Requested-With" },
        ],
      },
    ];
  },
});

export default nextConfig;
