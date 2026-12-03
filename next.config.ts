import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  allowedDevOrigins: ["preview-chat-97967360-1967-4ade-ab9a-f6640803b4eb.space-z.ai"],
};

export default nextConfig;
