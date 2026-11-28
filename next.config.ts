import type { NextConfig } from 'next';

const backendOrigin = (
  process.env.BACKEND_API_URL || 'http://localhost:8001'
).replace(/\/+$/, '');

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${backendOrigin}/api/:path*`,
      },
      {
        source: '/widget.js',
        destination: `${backendOrigin}/widget.js`,
      },
    ];
  },
};

export default nextConfig;
