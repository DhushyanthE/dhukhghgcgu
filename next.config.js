/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,

  // Disable static export to allow API routes
  // output: 'export',
  trailingSlash: true,
  skipTrailingSlashRedirect: true,

  // Image optimization settings
  images: {
    unoptimized: true,
    domains: ['localhost', 'kontourcoin.com']
  },

  // Environment variables
  env: {
    SOLANA_RPC_URL: process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com',
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
    NEXT_PUBLIC_QUANTUM_SERVICE_URL: process.env.NEXT_PUBLIC_QUANTUM_SERVICE_URL || 'http://localhost:8001',
    NEXT_PUBLIC_WEB3_AI_SERVICE_URL: process.env.NEXT_PUBLIC_WEB3_AI_SERVICE_URL || 'http://localhost:8090'
  },

  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      os: false,
      path: false,
      net: false,
      tls: false,
      crypto: false,
      stream: false,
      url: false,
      zlib: false,
      http: false,
      https: false,
      assert: false,
      buffer: require.resolve('buffer'),
    };

    config.plugins.push(
      new config.webpack.ProvidePlugin({
        Buffer: ['buffer', 'Buffer'],
        process: 'process/browser',
      })
    );

    return config;
  },

  // Headers for security (only when not using static export)
  async headers() {
    return [
      {
        source: '/api/(.*)',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: '*'
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, DELETE, OPTIONS'
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization'
          }
        ]
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          }
        ]
      }
    ];
  },

  // Experimental features (removed deprecated appDir)
  experimental: {
    serverComponentsExternalPackages: ['@solana/web3.js', 'web3', 'ethers']
  }
};

module.exports = nextConfig;