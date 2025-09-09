import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Desabilita ESLint durante o build para permitir deploy
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Mantém verificação de TypeScript
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
