/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
  },
  transpilePackages: [
    '@platform/types',
    '@platform/shared',
    '@platform/design-system',
    '@platform/ui',
    '@platform/auth',
    '@platform/contexts',
    '@platform/event-bus',
    '@platform/api-client',
  ],
}

export default nextConfig
