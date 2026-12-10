import type { Metadata } from "next";
import Image from "next/image";
import { chemin } from "@/lib/chemin";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/AddToCart";
import OrderButtons from "@/components/OrderButtons";
import ProductCard from "@/components/ProductCard";
import { site } from "@/config/site";
import { afficherPrix, produits, trouverProduit } from "@/data/produits";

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

export default async function Fiche({ params }: Props) {
  const p = trouverProduit((await params).slug);
  if (!p) notFound();
  const autres = produits.filter((x) => x.slug !== p.slug).slice(0, 4);
  const message = `Bonjour ! Je suis intéressée par le collier ${p.nom} (${afficherPrix(p)}). Est-il disponible ?`;

  const jsonLd = {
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article className="fiche">
        <div className="fiche__photo">
          <Image
            src={chemin(p.photo)}
            alt={`Collier ${p.nom} : perles ${p.perles.toLowerCase()}, pendentif ${p.pendentif.toLowerCase()}`}
            fill
            sizes="(min-width: 900px) 50vw, 100vw"
            priority
          />
        </div>
        <div className="fiche__texte">
          <Link href="/#creations" className="retour">&larr; Toutes les créations</Link>
          <p className="fiche__hebreu" lang="he" dir="rtl">{p.hebreu}</p>
          <h1 className="fiche__nom">{p.nom}</h1>
          <p className="fiche__sens">{p.sens}</p>
          <p className="fiche__desc">{p.description}</p>
          <dl className="fiche__details">
            <div><dt>Pendentif</dt><dd>{p.pendentif}</dd></div>
            <div><dt>Perles</dt><dd>{p.perles}</dd></div>
          </dl>
          <p className="fiche__prix">{afficherPrix(p)}</p>
          {p.disponible ? (
            <>
              <AddToCart slug={p.slug} nom={p.nom} />
              <p className="fiche__question">Une question avant de commander ?</p>
              <OrderButtons message={message} secondaire />
            </>
          ) : (
            <p className="fiche__indispo">Ce modèle n&rsquo;est plus disponible pour le moment.</p>
          )}
          <p className="fiche__livraison">
            Livraison en main propre : {site.livraisonZones}, {site.livraisonPrix} ₪ en plus. Ailleurs, selon la commande.
          </p>
          <p className="fiche__ig">
            <a href={p.instagram} target="_blank" rel="noopener noreferrer">Voir la publication sur Instagram</a>
          </p>
        </div>
      </article>

      <section className="section">
        <h2 className="section__titre">Autres créations</h2>
        <div className="grille grille--4">
          {autres.map((x) => (
            <ProductCard key={x.slug} produit={x} />
          ))}
        </div>
      </section>
    </>
  );
}
