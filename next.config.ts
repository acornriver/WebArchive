import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === 'production';

const nextConfig: NextConfig = {
  ...(isProd && { output: 'export' }),
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // 개발 서버가 AGENTS.md를 자동으로 만들지 않게 한다
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
