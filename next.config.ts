import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ensure local MDX blog files are traced into the serverless bundle on
  // Vercel (they are read with fs at request/build time).
  outputFileTracingIncludes: {
    "/blog/**": ["./src/content/blog/**/*.mdx"],
    "/": ["./src/content/blog/**/*.mdx"],
    "/rss.xml": ["./src/content/blog/**/*.mdx"],
    "/sitemap.xml": ["./src/content/blog/**/*.mdx"],
  },
  images: {
    // High-quality variants used by the profile avatar and photo.
    qualities: [75, 95],
    remotePatterns: [
      { protocol: "https", hostname: "media2.dev.to" },
      { protocol: "https", hostname: "dev-to-uploads.s3.amazonaws.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "cdn.myanimelist.net" },
      { protocol: "https", hostname: "covers.openlibrary.org" },
      { protocol: "https", hostname: "raw.githubusercontent.com" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "image.tmdb.org" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
