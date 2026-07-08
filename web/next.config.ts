import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "pino-pretty",
    "lokijs",
    "encoding",
    "@react-native-async-storage/async-storage",
    "pino",
    "thread-stream"
  ],
  typescript: {
    ignoreBuildErrors: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: process.env.NEXT_PUBLIC_API_URL 
          ? `${process.env.NEXT_PUBLIC_API_URL}/api/:path*` 
          : 'http://localhost:3001/api/:path*'
      }
    ];
  }
};

export default nextConfig;
