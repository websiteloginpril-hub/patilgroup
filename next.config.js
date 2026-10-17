/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { 
    unoptimized: true,
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  env: {
    NEXT_PUBLIC_GROQ_API_KEY: process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY || '',
  },
  // Note: optimizeCss removed (requires critters package)
  // Note: File upload size limits are configured in netlify.toml
  // Netlify Forms handles resume uploads with 10MB limit
  // Headers are handled by netlify.toml for better static export compatibility
};

module.exports = nextConfig;
