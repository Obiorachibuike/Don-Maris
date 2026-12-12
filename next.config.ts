
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    serverActions: {},
  },
  // Dev-only origins allowed to talk to the dev server (HMR websockets,
  // server actions, /_next assets). Hostnames, with subdomain wildcards.
  allowedDevOrigins: [
    "*.e2b.app",
    "6000-firebase-studio-1754788587016.cluster-cbeiita7rbe7iuwhvjs5zww2i4.cloudworkstations.dev",
  ],
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    // Local placeholder artwork (/api/ph/...) is served directly; other
    // images still go through the optimizer.
    loader: 'custom',
    loaderFile: './image-loader.js',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
