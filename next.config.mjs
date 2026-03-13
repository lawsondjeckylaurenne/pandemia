/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        // On expose l'API backend sous le même domaine que le frontend
        source: '/api/:path*',
        destination: 'https://pandemia-api-1u6s.onrender.com/api/:path*',
      },
    ];
  },
}

export default nextConfig
