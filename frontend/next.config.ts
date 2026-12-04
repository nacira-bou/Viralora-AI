import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produces a minimal self-contained server used by the production Docker image.
  output: "standalone",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
