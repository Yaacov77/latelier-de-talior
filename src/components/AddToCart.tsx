"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/i18n/LangProvider";
import { usePanier } from "@/lib/panier";
import { IconSac } from "./Icons";
import Lien from "./Lien";

export default function AddToCart({ slug, nom }: { slug: string; nom: string }) {
  const { t } = useLang();
  const { ajouter, items, pret } = usePanier();
  const [ajoute, setAjoute] = useState(false);
  const dansPanier = pret ? (items.find((i) => i.slug === slug)?.qte ?? 0) : 0;

  useEffect(() => {
    if (!ajoute) return;
    const id = setTimeout(() => setAjoute(false), 2500);
    return () => clearTimeout(id);
  }, [ajoute]);

  return (
    <div className="ajout">
      <button type="button" className="btn btn--plein" onClick={() => { ajouter(slug); setAjoute(true); }}>
        <IconSac size={20} /> {dansPanier > 0 ? t.panier.ajouterAutre : t.panier.ajouter}
      </button>
      <p className="ajout__etat" role="status">
        {ajoute || dansPanier > 0 ? (
          <>{t.panier.etat(nom, dansPanier)} <Lien href="/commande/">{t.panier.voir}</Lien></>
        ) : null}
      </p>
    </div>
  );
}
