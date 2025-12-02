import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Wajib: Agar jadi file statis HTML untuk Cloudflare
  output: 'export',
  
  // Wajib: Cloudflare gratis tidak support image optimizer bawaan Next.js
  images: {
    unoptimized: true,
  },
};

export default nextConfig;