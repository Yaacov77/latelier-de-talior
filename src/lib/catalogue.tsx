"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { produits as statiques, type Produit } from "@/data/produits";

type Ligne = {
  slug: string; nom: string; hebreu: string; sens: string; description: string; pendentif: string; perles: string;
  photo_url: string | null; prix: number; disponible: boolean; ordre: number; instagram: string | null;
  traductions: Produit["traductions"] | null;
};

const Ctx = createContext<Produit[]>(statiques);

/** Catalogue : celui du code au départ, remplacé par la base dès qu'elle répond. */
export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const [liste, setListe] = useState<Produit[]>(statiques);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    let annule = false;
    // Chargé à la demande : le client Supabase pèse ~70 Ko, inutile avant que la page soit affichée.
    import("@/lib/supabase")
      .then(({ supabase }) => supabase?.from("catalogue").select("*").order("ordre"))
      .then((res) => {
        if (!res) return;
        const { data, error } = res;
        if (annule || error || !data || data.length === 0) return;
        setListe(
          (data as Ligne[]).map((r) => ({
            slug: r.slug,
            nom: r.nom,
            hebreu: r.hebreu,
            sens: r.sens,
            description: r.description,
            pendentif: r.pendentif,
            perles: r.perles,
            photo: r.photo_url ?? statiques.find((s) => s.slug === r.slug)?.photo ?? "/logo.jpg",
            prix: r.prix,
            disponible: r.disponible,
            instagram: r.instagram ?? "",
            traductions: r.traductions ?? undefined,
          })),
        );
      });
    return () => {
      annule = true;
    };
  }, []);

  return <Ctx.Provider value={liste}>{children}</Ctx.Provider>;
}

export const useCatalogue = () => useContext(Ctx);
