import type { MetadataRoute } from "next";
import { produits } from "@/data/produits";
import { LANGUES } from "@/i18n";

export const dynamic = "force-static";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export default function sitemap(): MetadataRoute.Sitemap {
  const alt = (chemin: string) => ({ languages: Object.fromEntries(LANGUES.map((l) => [l, `${base}/${l}${chemin}`])) });
  return [
    ...LANGUES.map((l) => ({ url: `${base}/${l}/`, priority: 1, alternates: alt("/") })),
    ...produits.flatMap((p) => LANGUES.map((l) => ({ url: `${base}/${l}/creations/${p.slug}/`, priority: 0.8, alternates: alt(`/creations/${p.slug}/`) }))),
  ];
}
