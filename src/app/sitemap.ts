import type { MetadataRoute } from "next";
export const dynamic = "force-static";
import { produits } from "@/data/produits";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: base, priority: 1 }, ...produits.map((p) => ({ url: `${base}/creations/${p.slug}`, priority: 0.8 }))];
}
