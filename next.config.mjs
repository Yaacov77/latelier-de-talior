// Export statique (GitHub Pages). NEXT_PUBLIC_BASE_PATH = "/atelier-talior" tant que le site
// vit sous github.io/<nom-du-projet> ; vide avec un nom de domaine.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
};
export default nextConfig;
