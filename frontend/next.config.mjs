/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  reactStrictMode: true,
  outputFileTracingRoot: import.meta.dirname,
  // Lets a second, parallel `next dev` process (e.g. an agent verifying changes) use its own
  // build cache instead of racing another running instance over the default `.next` folder.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
};

export default nextConfig;
