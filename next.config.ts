import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  eslint: {
    // Cảnh báo: Cho phép build thành công ngay cả khi dự án có lỗi ESLint.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Cảnh báo: Cho phép build thành công ngay cả khi dự án có lỗi TypeScript (như any).
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
