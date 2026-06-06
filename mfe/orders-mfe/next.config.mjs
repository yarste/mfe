/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: [
    '@platform/types',
    '@platform/shared',
    '@platform/ui',
    '@platform/event-bus',
    '@platform/contexts',
    '@platform/api-client',
  ],
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
