const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const isStaticExport = process.env.NEXT_STATIC_EXPORT === 'true';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['localhost', '127.0.0.1'],
  // Keep the mobile bottom tab bar unobstructed in local dev & Playwright mobile viewports.
  devIndicators: false,
  // Allow running a second Next dev instance for Playwright without .next lock conflicts.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  ...(basePath ? { basePath } : {}),
  ...(isStaticExport
    ? {
        output: 'export',
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {
        async headers() {
          return [
            { source: '/(.*)', headers: securityHeaders },
            {
              source: '/sw.js',
              headers: [
                ...securityHeaders,
                { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
