import type { Metadata } from "next";
import FicheProduit from "@/components/FicheProduit";
import { localise, produits, trouverProduit } from "@/data/produits";
import { LANGUES } from "@/i18n";
import { chemin } from "@/lib/chemin";

type Props = { params: Promise<{ lang: string; slug: string }> };

export function generateStaticParams() {
  return LANGUES.flatMap((lang) => produits.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const brut = trouverProduit(slug);
  if (!brut) return {};
  const p = localise(brut, lang);
  return {
    title: `${p.nom} (${p.hebreu}) — ${p.sens}`,
    description: p.description,
    openGraph: { images: [p.photo] },
    alternates: { languages: Object.fromEntries(LANGUES.map((l) => [l, `/${l}/creations/${slug}/`])) },
  };
}

export default async function Page({ params }: Props) {
  const { lang, slug } = await params;
  const brut = trouverProduit(slug);
  const p = brut && localise(brut, lang);
  const jsonLd = p && {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.nom} (${p.hebreu})`,
    description: p.description,
    image: chemin(p.photo),
    brand: { "@type": "Brand", name: "L'atelier de Talior" },
    ...(p.prix != null && {
      offers: {
        "@type": "Offer",
        price: p.prix,
        priceCurrency: "ILS",
        availability: p.disponible ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    }),
  };
  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />}
      <FicheProduit slug={slug} />
    </>
  );
}
