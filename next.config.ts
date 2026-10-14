import type { NextConfig } from "next";

// URL do back-end Spring Boot (repositório TEDUND1BESNOTT1GR4_BACK).
// O back não tem CORS configurado, então o front repassa tudo que começa com
// /api para o back pelo próprio servidor do Next (rewrite). Assim o navegador
// só conversa com a mesma origem e não há problema de CORS.
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8080";

const nextConfig: NextConfig = {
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
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
