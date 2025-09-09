import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Permite warnings mas bloqueia erros críticos
    ignoreDuringBuilds: false,
  },
  typescript: {
    // Permite warnings mas bloqueia erros críticos
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
