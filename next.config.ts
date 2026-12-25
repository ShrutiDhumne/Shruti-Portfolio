import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: plain HTML, CSS, JS, fonts and films. There is no server.
  output: "export",
  // /work/automatic-ads/ becomes /work/automatic-ads/index.html, which every static host serves.
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
