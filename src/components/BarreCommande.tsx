"use client";

import { usePathname } from "next/navigation";
import { useLang } from "@/i18n/LangProvider";
import { useCatalogue } from "@/lib/catalogue";
import { lignesDepuis, sousTotal } from "@/lib/commande";
import { usePanier } from "@/lib/panier";
import Lien from "./Lien";

/** Rappel flottant (mobile) : la commande en cours et un accès direct pour la finaliser. */
export default function BarreCommande() {
  const { t } = useLang();
  const { items, pret, nombre } = usePanier();
  const catalogue = useCatalogue();
  const chemin = usePathname() ?? "";
  if (!pret || nombre === 0 || /\/(commande|creations?)\//.test(chemin) || /\/admin\/?$/.test(chemin)) return null;
  const total = sousTotal(lignesDepuis(items, catalogue));
  return (
    <Lien href="/commande/" className="barre">
      <span className="barre__n">{nombre}</span>
      <span className="barre__txt">{t.panier.voir}</span>
      <span className="barre__prix">{total} ₪</span>
    </Lien>
  );
}
