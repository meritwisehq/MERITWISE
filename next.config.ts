import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

// Strict CSP compatible with YouTube IFrame API, Google Drive PDF previews,
// Razorpay Checkout, and Cloudflare R2 audio playback.
const cspDirectives = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube.com https://s.ytimg.com https://checkout.razorpay.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com https://yt3.ggpht.com https://*.r2.cloudflarestorage.com https://*.supabase.co",
  "font-src 'self' data:",
  "media-src 'self' blob: https://*.r2.cloudflarestorage.com https://*.r2.dev",
  "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://drive.google.com https://docs.google.com https://*.supabase.co https://api.razorpay.com https://checkout.razorpay.com",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.r2.cloudflarestorage.com https://api.razorpay.com https://lumberjack.razorpay.com https://www.youtube.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://api.razorpay.com",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "**.r2.dev" },
    ],
  },
  async redirects() {
    return [
      // Permanent canonical redirect from www.meritwise.in to apex
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.meritwise.in" }],
        destination: "https://meritwise.in/:path*",
        permanent: true,
      },
      // Permanent consolidation redirects -> 8 core informational pages
      { source: "/faq", destination: "/help#faq", permanent: true },
      { source: "/faqs", destination: "/help#faq", permanent: true },
      { source: "/contact", destination: "/help#contact", permanent: true },
      { source: "/report-fraud", destination: "/help#report-fraud", permanent: true },
      { source: "/grievance", destination: "/help#grievance", permanent: true },
      { source: "/accessibility", destination: "/help#accessibility", permanent: true },
      { source: "/status", destination: "/help#service-status", permanent: true },
      { source: "/glossary", destination: "/help#faq", permanent: true },
      { source: "/security", destination: "/about#security", permanent: true },
      { source: "/trust", destination: "/about#trust", permanent: true },
      { source: "/legal", destination: "/terms#legal-information", permanent: true },
      { source: "/legal-information", destination: "/terms#legal-information", permanent: true },
      { source: "/disclaimer", destination: "/terms#disclaimer", permanent: true },
      { source: "/acceptable-use", destination: "/terms#acceptable-use", permanent: true },
      { source: "/code-of-conduct", destination: "/terms#code-of-conduct", permanent: true },
      { source: "/promotional-terms", destination: "/terms#promotional-terms", permanent: true },
      { source: "/academic-integrity", destination: "/terms#academic-integrity", permanent: true },
      { source: "/intellectual-property", destination: "/terms#intellectual-property", permanent: true },
      { source: "/shipping-delivery", destination: "/terms#digital-delivery", permanent: true },
      { source: "/cookie-policy", destination: "/privacy#cookies", permanent: true },
      { source: "/childrens-privacy", destination: "/privacy#childrens-privacy", permanent: true },
      { source: "/account-deletion", destination: "/privacy#account-deletion", permanent: true },
      { source: "/payment-policy", destination: "/refund-policy#payments", permanent: true },
      { source: "/assessment-policy", destination: "/certification#assessment", permanent: true },
      { source: "/certification-policy", destination: "/certification", permanent: true },
      { source: "/pricing", destination: "/courses", permanent: true },
      { source: "/roadmaps", destination: "/courses", permanent: true },
      { source: "/resources", destination: "/courses", permanent: true },
      { source: "/sitemap", destination: "/sitemap.xml", permanent: true },
    ];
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
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          { key: "Content-Security-Policy", value: cspDirectives },
          ...(isProd
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=63072000; includeSubDomains; preload",
                },
              ]
            : []),
        ],
      },
      {
        source: "/verify/:code*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
      },
    ];
  },
};

export default nextConfig;
