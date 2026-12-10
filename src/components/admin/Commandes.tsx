"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { lienTel, STATUTS, type CommandeDB, type Statut } from "./types";

const FILTRES: { id: string; label: string; statuts: Statut[] }[] = [
  { id: "cours", label: "En cours", statuts: ["a_faire", "prete", "remise"] },
  { id: "payees", label: "Payées", statuts: ["payee"] },
  { id: "toutes", label: "Toutes", statuts: ["a_faire", "prete", "remise", "payee", "annulee"] },
];

export default function Commandes() {
  const [liste, setListe] = useState<CommandeDB[] | null>(null);
  const [filtre, setFiltre] = useState("cours");
  const [erreur, setErreur] = useState("");

  const charger = useCallback(async () => {
    const { data, error } = await supabase!.from("commandes").select("*, lignes_commande(*)").order("created_at", { ascending: false });
    if (error) setErreur("Impossible de charger les commandes.");
    else setListe(data as CommandeDB[]);
  }, []);
  useEffect(() => { void charger(); }, [charger]);

  async function changer(id: string, statut: Statut) {
    setListe((l) => l && l.map((c) => (c.id === id ? { ...c, statut } : c)));
    const { error } = await supabase!.from("commandes").update({ statut }).eq("id", id);
    if (error) { setErreur("Le changement n'a pas été enregistré."); void charger(); }
  }

  const f = FILTRES.find((x) => x.id === filtre)!;
  const vues = (liste ?? []).filter((c) => f.statuts.includes(c.statut));

  return (
    <section>
      <h1 className="ad__titre">Commandes</h1>
      <div className="ad__puces" role="group" aria-label="Filtre">
        {FILTRES.map((x) => (
          <button key={x.id} type="button" aria-pressed={filtre === x.id} onClick={() => setFiltre(x.id)}>{x.label}</button>
        ))}
      </div>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}
      {liste === null && !erreur && <p>Chargement…</p>}
      {liste && vues.length === 0 && <p className="ad__vide">Aucune commande ici pour l&rsquo;instant.</p>}
      <ul className="ad__liste">
        {vues.map((c) => (
          <li key={c.id} className="ad__carte">
            <div className="ad__ligne">
              <strong>{c.nom}</strong>
              <span>{c.total} ₪{c.frais_livraison == null ? " + livraison" : ""}</span>
            </div>
            <p className="ad__petit">
              {new Date(c.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} · {c.ville} · {c.paiement === "bit" ? "Bit" : "Espèces"}
              {c.cadeau ? " · Cadeau" : ""}
            </p>
            <ul className="ad__items">
              {c.lignes_commande.map((l) => (
                <li key={l.id}>{l.qte} × {l.nom_produit}</li>
              ))}
            </ul>
            <p className="ad__petit">{c.adresse}{c.remarque ? ` — ${c.remarque}` : ""}</p>
            <div className="ad__actions">
              <select aria-label={`Statut de la commande de ${c.nom}`} value={c.statut} onChange={(e) => changer(c.id, e.target.value as Statut)}>
                {STATUTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
              <a className="btn btn--contour" href={`https://wa.me/${lienTel(c.telephone)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <a className="btn btn--contour" href={`tel:${c.telephone}`}>Appeler</a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
