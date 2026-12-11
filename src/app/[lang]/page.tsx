import type { Metadata } from "next";
import Image from "next/image";
import Grille from "@/components/Grille";
import Lien from "@/components/Lien";
import OrderButtons from "@/components/OrderButtons";
import { lienInstagram, site } from "@/config/site";
import { localise, trouverProduit } from "@/data/produits";
import { getDict, LANGUES } from "@/i18n";
import { chemin } from "@/lib/chemin";

const ordreLexique = ["sweet-hai", "ahava", "shalom", "mazal", "or", "keshet", "haktiva"];
type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = getDict(lang);
  return { title: { absolute: t.meta.titre }, alternates: { canonical: `/${lang}/`, languages: Object.fromEntries(LANGUES.map((l) => [l, `/${l}/`])) } };
}

export default async function Accueil({ params }: Props) {
  const { lang } = await params;
  const t = getDict(lang);
  const a = t.accueil;
  const lexique = ordreLexique.map((s) => trouverProduit(s)!).map((p) => localise(p, lang));
  const shalom = trouverProduit("shalom")!;

  return (
    <>
      <section className="hero">
        <div className="hero__texte">
          <h1 className="hero__titre">{a.titre}</h1>
          <p className="hero__sous">{a.sous}</p>
          <div className="hero__actions">
            <Lien href="/#creations" className="btn btn--plein">{a.cta1}</Lien>
            <Lien href="/#cadeau" className="btn btn--contour">{a.cta2}</Lien>
          </div>
          <ul className="garanties">{a.garanties.map((g) => <li key={g}>{g}</li>)}</ul>
        </div>
        <div className="hero__visuel">
          <svg className="hero__arc" viewBox="0 0 400 480" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
            <path d="M 30 470 C 8 250, 70 30, 200 30 C 330 30, 392 250, 370 470" pathLength="1" />
          </svg>
          <div className="hero__photo">
            <Image src={chemin(shalom.photo)} alt={a.altHero} fill sizes="(min-width: 900px) 40vw, 80vw" priority />
          </div>
        </div>
      </section>

      <section className="lexique" aria-label={a.lexique}>
        <ul className="lexique__liste">
          {lexique.map((p) => (
            <li key={p.slug}>
              <Lien href={`/creations/${p.slug}/`} className="mot">
                <span className="mot__hebreu" lang="he" dir="rtl">{p.hebreu}</span>
                <span className="mot__sens">{p.sens}</span>
              </Lien>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" id="creations">
        <h2 className="section__titre">{a.creations}</h2>
        <p className="section__intro">{a.creationsIntro}</p>
        <Grille />
      </section>

      <section className="section promesse" aria-label="—">
        {a.promesse.map(([titre, texte]) => (
          <div key={titre}>
            <h2>{titre}</h2>
            <p>{texte}</p>
          </div>
        ))}
      </section>

      <section className="section cadeau" id="cadeau">
        <h2 className="section__titre">{a.cadeauTitre}</h2>
        <p>{a.cadeauTexte}</p>
        <Lien href="/#creations" className="btn btn--plein">{a.cadeauCta}</Lien>
      </section>

      <section className="section section--sombre" id="commander">
        <h2 className="section__titre">{a.commanderTitre}</h2>
        <ol className="etapes">
          {a.etapes.map(([titre, texte], i) => (
            <li key={titre}>
              <span className="etapes__n">{i + 1}</span>
              <h3>{titre}</h3>
              <p>{texte || t.livraison(t.zones, site.livraisonPrix)}</p>
            </li>
          ))}
        </ol>
        <OrderButtons message={a.msgCommanderGeneral} />
      </section>

      <section className="section faq" id="faq">
        <h2 className="section__titre">{a.faqTitre}</h2>
        <div className="faq__liste">
          {a.faq(t.zones, site.livraisonPrix).map(([q, r]) => (
            <details key={q} className="faq__item">
              <summary>{q}</summary>
              <p>{r}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="section atelier" id="atelier">
        <h2 className="section__titre">{a.atelierTitre}</h2>
        <p>{a.atelier1}</p>
        <p>
          {(() => {
            const [avant, apres] = a.atelier2("\u0000").split("\u0000");
            return (
              <>
                {avant}
                <a href={lienInstagram} target="_blank" rel="noopener noreferrer">Instagram</a>
                {apres}
              </>
            );
          })()}
        </p>
      </section>
    </>
  );
}
