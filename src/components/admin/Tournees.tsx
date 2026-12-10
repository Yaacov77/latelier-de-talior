"use client";

import { useAdmin } from "./AdminData";
import CarteCommande from "./CarteCommande";
import type { CommandeDB } from "./types";

export default function Tournees() {
  const { commandes, pret } = useAdmin();
  const liste = commandes.filter((c) => c.statut === "a_faire" || c.statut === "prete");
  const groupes = new Map<string, CommandeDB[]>();
  for (const c of [...liste].reverse()) {
    const cle = c.ville.trim();
    groupes.set(cle, [...(groupes.get(cle) ?? []), c]);
  }
  // Villes où il y a le plus de colliers prêts en premier.
  const ordre = [...groupes.entries()].sort((a, b) => b[1].filter((c) => c.statut === "prete").length - a[1].filter((c) => c.statut === "prete").length);

  return (
    <section>
      <h1 className="ad__titre">Tournées</h1>
      <p className="ad__petit">Commandes à faire ou prêtes, regroupées par ville. Livrez en une fois par secteur.</p>
      {!pret && <p>Chargement…</p>}
      {pret && ordre.length === 0 && <p className="ad__vide">Rien à livrer pour l&rsquo;instant.</p>}
      {ordre.map(([ville, cmds]) => {
        const totaux = new Map<string, number>();
        cmds.forEach((c) => c.lignes_commande.forEach((l) => totaux.set(l.nom_produit, (totaux.get(l.nom_produit) ?? 0) + l.qte)));
        const especes = cmds.filter((c) => c.paiement === "especes").reduce((t, c) => t + c.total, 0);
        const bit = cmds.filter((c) => c.paiement === "bit").reduce((t, c) => t + c.total, 0);
        const pretes = cmds.filter((c) => c.statut === "prete").length;
        return (
          <article key={ville} className="ad__tournee">
            <h2>{ville} <span>{pretes} prête{pretes > 1 ? "s" : ""} sur {cmds.length}</span></h2>
            <p className="ad__apporter"><strong>À emporter :</strong> {[...totaux.entries()].map(([n, q]) => `${q} × ${n}`).join(", ")}</p>
            <p className="ad__petit">À encaisser : {especes} ₪ en espèces · {bit} ₪ par Bit</p>
            <ul className="ad__liste">{cmds.map((c) => <CarteCommande key={c.id} c={c} />)}</ul>
          </article>
        );
      })}
    </section>
  );
}
