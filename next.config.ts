import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 첫 화면("/")에서 3D 냥동산(public/nyangdongsan.html)을 보여 줘요.
  // 주소창에는 "/" 그대로 보여요.
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/nyangdongsan.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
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
};

export default nextConfig;
