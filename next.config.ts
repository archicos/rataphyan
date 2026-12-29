import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // CHANGELOG.md dibaca saat halaman dibuka, jadi harus ikut terbawa ke server.
  outputFileTracingIncludes: { "/versions": ["./CHANGELOG.md"] },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
