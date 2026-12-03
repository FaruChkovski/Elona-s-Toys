import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // firebase-admin -> jwks-rsa -> jose@6 is ESM-only. Loading it through Next's
  // bundled require() throws ERR_REQUIRE_ESM in the serverless runtime; keep it
  // external so Node's native loader (require(esm), Node >=23) handles it.
  serverExternalPackages: ["firebase-admin"],
  experimental: {
    agentFeedback: true,
  },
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
