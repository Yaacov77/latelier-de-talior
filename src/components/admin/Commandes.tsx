"use client";

import { useMemo, useState } from "react";
import { useAdmin } from "./AdminData";
import CarteCommande from "./CarteCommande";
import NouvelleCommande from "./NouvelleCommande";
import type { Statut } from "./types";

const FILTRES: { id: string; label: string; statuts: Statut[] }[] = [
  { id: "confirmer", label: "À confirmer", statuts: ["a_confirmer"] },
  { id: "afaire", label: "À faire", statuts: ["a_faire"] },
  { id: "livrer", label: "À livrer", statuts: ["prete"] },
  { id: "encaisser", label: "À encaisser", statuts: ["remise"] },
  { id: "payees", label: "Payées", statuts: ["payee"] },
  { id: "toutes", label: "Toutes", statuts: ["a_confirmer", "a_faire", "prete", "remise", "payee", "annulee"] },
];

export default function Commandes({ filtreInitial = "afaire" }: { filtreInitial?: string }) {
  const { commandes, pret, erreur } = useAdmin();
  const [filtre, setFiltre] = useState(filtreInitial);
  const [q, setQ] = useState("");
  const [nouvelle, setNouvelle] = useState(false);

  const compte = (ids: Statut[]) => commandes.filter((c) => ids.includes(c.statut)).length;
  const vues = useMemo(() => {
    const f = FILTRES.find((x) => x.id === filtre)!;
    const t = q.trim().toLowerCase();
    return commandes
      .filter((c) => f.statuts.includes(c.statut))
      .filter((c) => !t || `${c.nom} ${c.telephone} ${c.ville} ${c.adresse}`.toLowerCase().includes(t));
  }, [commandes, filtre, q]);

  if (nouvelle) return <NouvelleCommande fermer={() => setNouvelle(false)} />;

  return (
    <section>
      <div className="ad__entete">
        <h1 className="ad__titre">Commandes</h1>
        <button type="button" className="btn btn--plein" onClick={() => setNouvelle(true)}>+ Nouvelle</button>
      </div>
      <input className="ad__recherche" type="search" placeholder="Chercher une cliente, un numéro, une ville…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Chercher une commande" />
      <div className="ad__puces" role="group" aria-label="Filtre">
        {FILTRES.map((x) => (
          <button key={x.id} type="button" aria-pressed={filtre === x.id} onClick={() => setFiltre(x.id)}>
            {x.label}{x.id !== "toutes" && <span className="ad__n">{compte(x.statuts)}</span>}
          </button>
        ))}
      </div>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}
      {!pret && <p>Chargement…</p>}
      {pret && vues.length === 0 && <p className="ad__vide">{q ? "Aucun résultat." : "Rien ici pour l'instant. Bravo !"}</p>}
      <ul className="ad__liste">
        {vues.map((c) => <CarteCommande key={c.id} c={c} />)}
      </ul>
    </section>
  );
}
