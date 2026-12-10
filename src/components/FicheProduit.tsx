"use client";

import Image from "next/image";
import AddToCart from "@/components/AddToCart";
import Lien from "@/components/Lien";
import OrderButtons from "@/components/OrderButtons";
import ProductCard from "@/components/ProductCard";
import { site } from "@/config/site";
import { afficherPrix, localise } from "@/data/produits";
import { useLang } from "@/i18n/LangProvider";
import { useCatalogue } from "@/lib/catalogue";
import { chemin } from "@/lib/chemin";

export default function FicheProduit({ slug }: { slug: string }) {
  const { lang, t } = useLang();
  const catalogue = useCatalogue();
  const brut = catalogue.find((x) => x.slug === slug);

  if (!brut) {
    return (
      <section className="section introuvable">
        <h1 className="section__titre">{t.fiche.introuvable}</h1>
        <p>{t.fiche.introuvableTexte}</p>
        <Lien href="/#creations" className="btn btn--plein">{t.fiche.voir}</Lien>
      </section>
    );
  }

  const p = localise(brut, lang);
  const autres = catalogue.filter((x) => x.slug !== p.slug).slice(0, 4);
  const message = t.fiche.msgInteresse(p.nom, afficherPrix(p, t.prix.surDemande));

  return (
    <>
      <article className="fiche">
        <div className="fiche__photo">
          <Image src={chemin(p.photo)} alt={t.fiche.alt(p.nom, p.perles, p.pendentif)} fill sizes="(min-width: 900px) 50vw, 100vw" priority />
        </div>
        <div className="fiche__texte">
          <Lien href="/#creations" className="retour">{t.fiche.retour}</Lien>
          <p className="fiche__hebreu" lang="he" dir="rtl">{p.hebreu}</p>
          <h1 className="fiche__nom">{p.nom}</h1>
          <p className="fiche__sens">{t.fiche.dit(p.sens)}</p>
          <p className="fiche__desc">{p.description}</p>
          <dl className="fiche__details">
            <div><dt>{t.fiche.pendentif}</dt><dd>{p.pendentif}</dd></div>
            <div><dt>{t.fiche.perles}</dt><dd>{p.perles}</dd></div>
          </dl>
          <p className="fiche__prix">{afficherPrix(p, t.prix.surDemande)}</p>
          <p className="fiche__promesse">{t.fiche.promesse}</p>
          {p.disponible ? (
            <>
              <AddToCart slug={p.slug} nom={p.nom} />
              <p className="fiche__question">{t.fiche.question}</p>
              <OrderButtons message={message} secondaire />
            </>
          ) : (
            <p className="fiche__indispo">{t.fiche.indispo}</p>
          )}
          <p className="fiche__livraison">{t.livraisonCourte(t.zones, site.livraisonPrix)}</p>
          {p.instagram && (
            <p className="fiche__ig">
              <a href={p.instagram} target="_blank" rel="noopener noreferrer">{t.fiche.instagram}</a>
            </p>
          )}
        </div>
      </article>

      <section className="section">
        <h2 className="section__titre">{t.fiche.autres}</h2>
        <div className="grille grille--4">
          {autres.map((x) => <ProductCard key={x.slug} produit={x} />)}
        </div>
      </section>
    </>
  );
}
