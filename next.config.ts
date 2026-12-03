import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "qnuyqbdiimqczmbelmux.supabase.co",
        pathname: "/storage/v1/object/sign/old-phone-photos/**",
      },
      {
        protocol: "https",
        hostname: "qnuyqbdiimqczmbelmux.supabase.co",
        pathname: "/storage/v1/object/public/approved-phone-photos/**",
      },
    ],
  },
};

export default nextConfig;
