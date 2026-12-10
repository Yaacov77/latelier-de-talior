"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { lienTel, type CommandeDB } from "./types";

export default function Tournees() {
  const [liste, setListe] = useState<CommandeDB[] | null>(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    supabase!.from("commandes").select("*, lignes_commande(*)").in("statut", ["a_faire", "prete"]).order("created_at")
      .then(({ data, error }) => (error ? setErreur("Impossible de charger les tournées.") : setListe(data as CommandeDB[])));
  }, []);

  const groupes = new Map<string, CommandeDB[]>();
  for (const c of liste ?? []) {
    const cle = c.ville.trim();
    groupes.set(cle, [...(groupes.get(cle) ?? []), c]);
  }

  return (
    <section>
      <h1 className="ad__titre">Tournées</h1>
      <p className="ad__petit">Commandes à faire ou prêtes, regroupées par ville.</p>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}
      {liste && groupes.size === 0 && <p className="ad__vide">Rien à livrer pour l&rsquo;instant.</p>}
      {[...groupes.entries()].map(([ville, cmds]) => {
        const totaux = new Map<string, number>();
        cmds.forEach((c) => c.lignes_commande.forEach((l) => totaux.set(l.nom_produit, (totaux.get(l.nom_produit) ?? 0) + l.qte)));
        const aEncaisser = cmds.filter((c) => c.paiement === "especes").reduce((t, c) => t + c.total, 0);
        return (
          <article key={ville} className="ad__tournee">
            <h2>{ville} <span>({cmds.length})</span></h2>
            <p className="ad__apporter"><strong>À emporter :</strong> {[...totaux.entries()].map(([n, q]) => `${q} × ${n}`).join(", ")}</p>
            {aEncaisser > 0 && <p className="ad__petit">Espèces à encaisser : {aEncaisser} ₪</p>}
            <ul className="ad__liste">
              {cmds.map((c) => (
                <li key={c.id} className="ad__carte">
                  <div className="ad__ligne"><strong>{c.nom}</strong><span>{c.statut === "prete" ? "Prête" : "À faire"}</span></div>
                  <p>{c.adresse}</p>
                  <ul className="ad__items">{c.lignes_commande.map((l) => <li key={l.id}>{l.qte} × {l.nom_produit}</li>)}</ul>
                  <div className="ad__actions">
                    <a className="btn btn--contour" href={`tel:${c.telephone}`}>{c.telephone}</a>
                    <a className="btn btn--contour" href={`https://wa.me/${lienTel(c.telephone)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </section>
  );
}
