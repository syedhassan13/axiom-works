/** Static export: deployable to any static host (Vercel, Netlify, GitHub Pages, S3...) */
const nextConfig = { output: 'export', trailingSlash: true, images: { unoptimized: true }, reactStrictMode: true };
export default nextConfig;
