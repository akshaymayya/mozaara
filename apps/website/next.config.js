/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // ── Images — allow CMS and Cloudflare R2 sources ──────────────────────────
  images: {
    remotePatterns: [
      // Cloudflare R2 bucket (production media)
      {
        protocol: 'https',
        hostname: '*.r2.cloudflarestorage.com',
      },
      {
        protocol: 'https',
        hostname: 'pub-*.r2.dev',
      },
      // Self-hosted CMS (development)
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3001',
      },
      // Deployed CMS domain
      {
        protocol: 'https',
        hostname: 'cms.mozaara.com',
      },
      {
        protocol: 'https',
        hostname: 'cms.reintelligence.in',
      },
    ],
  },

  // ── Security Headers ──────────────────────────────────────────────────────
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

module.exports = nextConfig
