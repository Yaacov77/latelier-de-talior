import type { MetadataRoute } from "next";
export const dynamic = "force-static";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/fr/commande", "/en/commande", "/he/commande", "/admin", "/fr/admin", "/en/admin", "/he/admin"] }, sitemap: `${base}/sitemap.xml` };
}
