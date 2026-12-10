"use client";

import { useLang } from "@/i18n/LangProvider";
import { usePanier } from "@/lib/panier";
import { IconSac } from "./Icons";
import Lien from "./Lien";

export default function CartLink() {
  const { t } = useLang();
  const { nombre, pret } = usePanier();
  const n = pret ? nombre : 0;
  return (
    <Lien href="/commande/" className="sac" aria-label={t.nav.panier(n)}>
      <IconSac />
      {n > 0 && <span className="sac__n" aria-hidden="true">{n}</span>}
    </Lien>
  );
}
