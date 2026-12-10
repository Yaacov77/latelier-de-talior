"use client";

import Image from "next/image";
import Link from "next/link";
import AddToCart from "@/components/AddToCart";
import OrderButtons from "@/components/OrderButtons";
import ProductCard from "@/components/ProductCard";
import { site } from "@/config/site";
import { afficherPrix } from "@/data/produits";
import { useCatalogue } from "@/lib/catalogue";
import { chemin } from "@/lib/chemin";

export default function FicheProduit({ slug }: { slug: string }) {
  const catalogue = useCatalogue();
  const p = catalogue.find((x) => x.slug === slug);

  if (!p) {
    return (
      <section className="section introuvable">
        <h1 className="section__titre">Ce collier est introuvable</h1>
        <p>Il n&rsquo;existe pas ou plus. Les autres créations vous attendent.</p>
        <Link href="/#creations" className="btn btn--plein">Voir les créations</Link>
      </section>
    );
  }

  const autres = catalogue.filter((x) => x.slug !== p.slug).slice(0, 4);
  const message = `Bonjour ! Je suis intéressée par le collier ${p.nom} (${afficherPrix(p)}). Est-il disponible ?`;

  return (
    <>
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
          <p className="fiche__sens">Ce collier dit : «&nbsp;{p.sens}&nbsp;».</p>
          <p className="fiche__desc">{p.description}</p>
          <dl className="fiche__details">
            <div><dt>Pendentif</dt><dd>{p.pendentif}</dd></div>
            <div><dt>Perles</dt><dd>{p.perles}</dd></div>
          </dl>
          <p className="fiche__prix">{afficherPrix(p)}</p>
          <p className="fiche__promesse">Fait à la demande, rien que pour vous. Paiement par Bit ou en espèces à la remise.</p>
          {p.disponible ? (
            <>
              <AddToCart slug={p.slug} nom={p.nom} />
              <p className="fiche__question">Une question avant de commander ?</p>
              <OrderButtons message={message} secondaire />
            </>
          ) : (
            <p className="fiche__indispo">Ce modèle n&rsquo;est pas disponible pour le moment. Écrivez-moi, on peut peut-être en créer un autre.</p>
          )}
          <p className="fiche__livraison">
            Livraison en main propre : {site.livraisonZones}, {site.livraisonPrix} ₪ en plus. Ailleurs, selon la commande.
          </p>
          {p.instagram && (
            <p className="fiche__ig">
              <a href={p.instagram} target="_blank" rel="noopener noreferrer">Voir la publication sur Instagram</a>
            </p>
          )}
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
