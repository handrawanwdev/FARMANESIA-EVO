import { createSecureHeaders } from "next-secure-headers";

// API server configuration
const API_SERVER = process.env.BACKEND_URL || 'https://api.farmanesia.id';

const hostnames = [
  "avatars.githubusercontent.com",
  "lh3.googleusercontent.com",
  "githubusercontent.com",
  "googleusercontent.com",
  "images.unsplash.com",
  "cdn.discordapp.com",
  "res.cloudinary.com",
  "www.gravatar.com",
  "api.dicebear.com",
  "img.youtube.com",
  "discordapp.com",
  "pbs.twimg.com",
  "i.imgur.com",
  "utfs.io",
  "asset.kompas.com",
  "images.pexels.com",
  "images.unsplash.com"
];

const isExport = process.env.NEXT_EXPORT === 'true';

const nextConfig = {
  // API rewrites for local development to connect to backend server
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${API_SERVER}/api/:path*` // Proxy API requests to the backend server
      }
    ];
  },
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Transpile Radix UI and other ESM packages
  transpilePackages: [
    '@radix-ui/react-tabs',
    '@radix-ui/react-id',
    '@radix-ui/react-roving-focus',
    '@radix-ui/react-primitive',
    '@radix-ui/primitive',
    '@radix-ui/react-context',
    '@radix-ui/react-collection',
    '@radix-ui/react-direction',
    '@radix-ui/react-use-controllable-state',
    '@radix-ui/react-use-callback-ref',
    '@radix-ui/react-compose-refs',
    '@radix-ui/react-presence',
    '@radix-ui/react-slot'
  ],
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: hostnames.map((hostname) => ({
      protocol: "https",
      hostname,
    })),
    unoptimized: true, // Disable Image Optimization for export
  },
  
  /**
  * Set custom website headers with next-secure-headers.
  * @see https://github.com/jagaapple/next-secure-headers
  */
  async headers() {
    if (!isExport) {
      return [
        {
          /**
           * Set security headers to all routes.
           */
          source: "/(.*)",
          headers: createSecureHeaders(),
        },
      ];
    }
    return [];
  },
  /**
   * Dangerously allow builds to successfully complete
   * even if your project has the types/eslint errors.
   *
   * Next.js has built-in support for TypeScript, using its own plugin.
   * But while you use `pnpm build`, it stops on the first type errors.
   * So you can use `pnpm bv` to check all type warns and errors at once.
   */
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
