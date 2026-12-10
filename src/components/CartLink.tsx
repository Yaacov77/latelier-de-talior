"use client";

import Link from "next/link";
import { usePanier } from "@/lib/panier";
import { IconSac } from "./Icons";

export default function CartLink() {
  const { nombre, pret } = usePanier();
  const n = pret ? nombre : 0;
  return (
    <Link href="/commande" className="sac" aria-label={n ? `Ma commande, ${n} article${n > 1 ? "s" : ""}` : "Ma commande, vide"}>
      <IconSac />
      {n > 0 && <span className="sac__n" aria-hidden="true">{n}</span>}
    </Link>
  );
}
