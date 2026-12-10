"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { CommandeDB, ProduitDB } from "./types";

const aujourdhui = () => new Date().toISOString().slice(0, 7);

export default function Bilan() {
  const [mois, setMois] = useState(aujourdhui());
  const [cmds, setCmds] = useState<CommandeDB[] | null>(null);
  const [produits, setProduits] = useState<ProduitDB[]>([]);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    Promise.all([
      supabase!.from("commandes").select("*, lignes_commande(*)").neq("statut", "annulee"),
      supabase!.from("produits").select("*"),
    ]).then(([c, p]) => {
      if (c.error || p.error) setErreur("Impossible de charger le bilan.");
      else { setCmds(c.data as CommandeDB[]); setProduits(p.data as ProduitDB[]); }
    });
  }, []);

  const r = useMemo(() => {
    const duMois = (cmds ?? []).filter((c) => c.created_at.slice(0, 7) === mois);
    const payees = duMois.filter((c) => c.statut === "payee");
    const caProduits = payees.reduce((t, c) => t + c.lignes_commande.reduce((s, l) => s + l.prix_vendu * l.qte, 0), 0);
    const livraison = payees.reduce((t, c) => t + (c.frais_livraison ?? 0), 0);
    const couts = payees.reduce((t, c) => t + c.lignes_commande.reduce((s, l) => s + l.cout * l.qte, 0), 0);
    const aEncaisser = duMois.filter((c) => c.statut !== "payee").reduce((t, c) => t + c.total, 0);
    const ventes = new Map<string, number>();
    produits.forEach((p) => ventes.set(p.nom, 0));
    duMois.forEach((c) => c.lignes_commande.forEach((l) => ventes.set(l.nom_produit, (ventes.get(l.nom_produit) ?? 0) + l.qte)));
    const classement = [...ventes.entries()].sort((a, b) => b[1] - a[1]);
    const sansCout = produits.filter((p) => p.cout === 0).length;
    return { n: duMois.length, nPayees: payees.length, caProduits, livraison, couts, benefice: caProduits - couts, aEncaisser, classement, sansCout };
  }, [cmds, mois, produits]);

  return (
    <section>
      <h1 className="ad__titre">Bilan</h1>
      <div className="champ">
        <label htmlFor="ad-mois">Mois</label>
        <input id="ad-mois" type="month" value={mois} onChange={(e) => setMois(e.target.value || aujourdhui())} />
      </div>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}
      {cmds && (
        <>
          <dl className="ad__chiffres">
            <div><dt>Chiffre d&rsquo;affaires (payé)</dt><dd>{r.caProduits} ₪</dd></div>
            <div><dt>Coût de fabrication</dt><dd>{r.couts} ₪</dd></div>
            <div className="ad__fort"><dt>Bénéfice</dt><dd>{r.benefice} ₪</dd></div>
            <div><dt>Livraison encaissée</dt><dd>{r.livraison} ₪</dd></div>
            <div><dt>Reste à encaisser</dt><dd>{r.aEncaisser} ₪</dd></div>
            <div><dt>Commandes</dt><dd>{r.n} ({r.nPayees} payées)</dd></div>
          </dl>
          {r.sansCout > 0 && <p className="note">{r.sansCout} modèle(s) n&rsquo;ont pas de coût de fabrication : le bénéfice est surestimé. Renseignez-les dans Produits.</p>}
          <h2 className="ad__sous">Ventes par modèle</h2>
          <ol className="ad__classement">
            {r.classement.map(([nom, q]) => <li key={nom}><span>{nom}</span><strong>{q}</strong></li>)}
          </ol>
        </>
      )}
    </section>
  );
}
