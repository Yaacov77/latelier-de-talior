"use client";

import Image from "next/image";
import { afficherPrix, lienProduit, localise, type Produit } from "@/data/produits";
import { useLang } from "@/i18n/LangProvider";
import { chemin } from "@/lib/chemin";
import Lien from "./Lien";

export default function ProductCard({ produit, priority = false }: { produit: Produit; priority?: boolean }) {
  const { lang, t } = useLang();
  const p = localise(produit, lang);
  return (
    <Lien href={lienProduit(p.slug)} className="carte">
      <span className="carte__photo">
        <Image src={chemin(p.photo)} alt={t.fiche.alt(p.nom, p.perles, p.pendentif)} fill sizes="(min-width: 900px) 30vw, 50vw" priority={priority} />
      </span>
      <span className="carte__texte">
        <span className="carte__hebreu" lang="he" dir="rtl">{p.hebreu}</span>
        <span className="carte__nom">{p.nom}</span>
        <span className="carte__sens">{p.sens}</span>
        <span className="carte__prix">{afficherPrix(p, t.prix.surDemande)}</span>
      </span>
    </Lien>
  );
}
