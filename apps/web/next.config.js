const supabaseOrigin = new URL(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://kxwuqulepsuwnlvygfij.supabase.co',
).origin;
const apiOrigin = new URL(process.env.NEXT_PUBLIC_API_URL || 'https://api.alisherdev.uz').origin;
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Shared workspace package (i18n dictionaries, types) is TypeScript source.
  transpilePackages: ['@alisherdev/shared'],

  // Performance optimizations
  compress: true,

  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: new URL(supabaseOrigin).hostname,
        pathname: '/storage/v1/object/public/portfolio/**',
      },
    ],
  },

  // Security headers
  async headers() {
    const contentSecurityPolicy = [
      "default-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      `img-src 'self' data: blob: ${supabaseOrigin}`,
      `connect-src 'self' ${apiOrigin}`,
      'upgrade-insecure-requests',
    ].join('; ');

    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), usb=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
        ],
      },
    ];
  },

  // Redirects
  async redirects() {
    return [
      // Keep previously shared report links working after the filename cleanup.
      ...[
        ['OffSec/Offsec_Amaterasu.pdf', 'OffSec/Amaterasu.pdf'],
        ['OffSec/Offsec_Blogger.pdf', 'OffSec/Blogger.pdf'],
        ['OffSec/Offsec_ColdBoxEasy.pdf', 'OffSec/ColdBoxEasy.pdf'],
        ['OffSec/Offsec_DriftingBlues6.pdf', 'OffSec/DriftingBlues6.pdf'],
        ['OffSec/Offsec_Moneybox.pdf', 'OffSec/Moneybox.pdf'],
        ['OffSec/Offsec_OnSystemShellDredd.pdf', 'OffSec/OnSystemShellDredd.pdf'],
        ['OffSec/Offsec_SunsetNoontide.pdf', 'OffSec/SunsetNoontide.pdf'],
        ['Vulnyx/Vulnyx_Eternal_Blue.pdf', 'Vulnyx/Eternal_Blue.pdf'],
        ['Vulnyx/Vulnyx_Hosting.pdf', 'Vulnyx/Hosting.pdf'],
      ].map(([oldPath, newPath]) => ({
        source: `/library/reports/${oldPath}`,
        destination: `/library/reports/${newPath}`,
        permanent: true,
      })),
      {
        source: '/github',
        destination: 'https://github.com/Alisher0903',
        permanent: false,
      },
      {
        source: '/linkedin',
        destination: 'https://www.linkedin.com/in/alisher-sodiqov-491183310',
        permanent: false,
      },
      {
        source: '/twitter',
        destination: 'https://x.com/ascyber777',
        permanent: false,
      },
      {
        source: '/email',
        destination: 'mailto:info@alisherdev.uz',
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;
