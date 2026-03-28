/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },
  // If CORS is handled natively on backend, rewrites aren't strictly required,
  // but could be used. Skipping since CORS credentials: true was verified.
};

module.exports = nextConfig;
