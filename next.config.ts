import type { NextConfig } from "next"

// Allow self-signed / IP-only SSL certs when the API proxy route calls the backend.
// The proxy runs in Node.js (not Turbopack's Rust engine) so this flag is respected.
// Dev-only: skipped in production so TLS verification stays enforced there.
if (
  process.env.NODE_ENV !== "production" &&
  process.env.NODE_TLS_REJECT_UNAUTHORIZED !== "1"
) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"
}

const nextConfig: NextConfig = {
  trailingSlash: true,
  productionBrowserSourceMaps: false,
  images: {
    // Không khai `remotePatterns`: template chỉ dùng ảnh trong `public/`.
    // Dự án cần ảnh từ host khác thì thêm host cụ thể ở đây — hẹp hơn là an toàn hơn,
    // vì `next/image` sẽ proxy ảnh qua app thay vì tải thẳng từ bất kỳ domain nào.
    remotePatterns: [],
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ["@svgr/webpack"],
    })
    return config
  },
  turbopack: {
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
  },
}

export default nextConfig