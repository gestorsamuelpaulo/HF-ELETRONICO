import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "xvnnftppsyuuymihgutv.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async rewrites() {
    const supaPublic = `${process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xvnnftppsyuuymihgutv.supabase.co"}/storage/v1/object/public`;
    return [
      {
        source: "/images/hf-logo.png",
        destination: `${supaPublic}/media/brand/hf-logo.png`,
      },
      {
        source: "/images/hf-banner-reference.png",
        destination: `${supaPublic}/media/brand/hf-banner-reference.png`,
      },
      {
        source: "/images/banners/:path*",
        destination: `${supaPublic}/banners/:path*`,
      },
      {
        source: "/images/products/:path*",
        destination: `${supaPublic}/products/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
