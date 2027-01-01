import { existsSync } from "node:fs";
import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

// The home page photo is not part of the repository. Without one, a blank picture is shown.
const heroImage = existsSync("public/foto/hero-kerajinan.jpg") ? "/foto/hero-kerajinan.jpg" : "/foto/hero-placeholder.svg";

const nextConfig: NextConfig = {
  env: { HERO_IMAGE: heroImage },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Product photos come from the public bucket of our own Supabase project only.
    remotePatterns: supabaseUrl ? [new URL("/storage/v1/object/public/product-images/**", supabaseUrl)] : [],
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
