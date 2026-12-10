import type { Metadata } from "next";
import FicheProduit from "@/components/FicheProduit";
import { produits, trouverProduit } from "@/data/produits";
import { chemin } from "@/lib/chemin";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return produits.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = trouverProduit((await params).slug);
  if (!p) return {};
  return {
    title: `${p.nom} (${p.hebreu}) — ${p.sens}`,
    description: p.description,
    openGraph: { images: [p.photo] },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const p = trouverProduit(slug);
  const jsonLd = p && {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `Collier ${p.nom}`,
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
