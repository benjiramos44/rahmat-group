/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Keamanan: Tolak pemrosesan SVG berbahaya melalui Next.js Image Optimizer
    dangerouslyAllowSVG: false,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  // Keamanan: Hapus header x-powered-by agar tidak mengekspos framework Next.js
  poweredByHeader: false,
};

module.exports = nextConfig;
