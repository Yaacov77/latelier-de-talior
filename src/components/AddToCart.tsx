"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePanier } from "@/lib/panier";
import { IconSac } from "./Icons";

export default function AddToCart({ slug, nom }: { slug: string; nom: string }) {
  const { ajouter, items, pret } = usePanier();
  const [ajoute, setAjoute] = useState(false);
  const dansPanier = pret ? (items.find((i) => i.slug === slug)?.qte ?? 0) : 0;

  useEffect(() => {
    if (!ajoute) return;
    const t = setTimeout(() => setAjoute(false), 2500);
    return () => clearTimeout(t);
  }, [ajoute]);

  return (
    <div className="ajout">
      <button
        type="button"
        className="btn btn--plein"
        onClick={() => {
          ajouter(slug);
          setAjoute(true);
        }}
      >
        <IconSac size={20} /> {dansPanier > 0 ? "Ajouter un autre" : "Ajouter à ma commande"}
      </button>
      <p className="ajout__etat" role="status">
        {ajoute || dansPanier > 0 ? (
          <>
            {nom} : {dansPanier} dans votre commande. <Link href="/commande">Voir ma commande</Link>
          </>
        ) : null}
      </p>
    </div>
  );
}
