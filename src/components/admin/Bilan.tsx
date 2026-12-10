"use client";

import { useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAdmin } from "./AdminData";
import { aujourdhuiISO, CATEGORIES_DEPENSE, coutFabrication, moisDe, sousTotal } from "./types";

export default function Bilan() {
  const { commandes, depenses, produits, pret, recharger } = useAdmin();
  const [mois, setMois] = useState(aujourdhuiISO().slice(0, 7));
  const [libelle, setLibelle] = useState("");
  const [montant, setMontant] = useState("");
  const [cat, setCat] = useState("matiere");
  const [erreur, setErreur] = useState("");

  const r = useMemo(() => {
    const actives = commandes.filter((c) => c.statut !== "annulee");
    // Une commande payée compte dans le mois du paiement.
    const payees = actives.filter((c) => c.statut === "payee" && moisDe(c.paye_le ?? c.created_at) === mois);
    const duMois = actives.filter((c) => moisDe(c.created_at) === mois);
    const ventes = payees.reduce((t, c) => t + sousTotal(c) - c.remise, 0);
    const remises = payees.reduce((t, c) => t + c.remise, 0);
    const livraison = payees.reduce((t, c) => t + (c.frais_livraison ?? 0), 0);
    const fabrication = payees.reduce((t, c) => t + coutFabrication(c), 0);
    const dep = depenses.filter((d) => moisDe(d.date) === mois);
    const totalDep = dep.reduce((t, d) => t + d.montant, 0);
    const aEncaisser = actives.filter((c) => c.statut !== "payee").reduce((t, c) => t + c.total, 0);
    const parModele = new Map<string, { q: number; ca: number; marge: number }>();
    produits.forEach((p) => parModele.set(p.nom, { q: 0, ca: 0, marge: 0 }));
    duMois.forEach((c) => c.lignes_commande.forEach((l) => {
      const x = parModele.get(l.nom_produit) ?? { q: 0, ca: 0, marge: 0 };
      x.q += l.qte; x.ca += l.prix_vendu * l.qte; x.marge += (l.prix_vendu - l.cout) * l.qte;
      parModele.set(l.nom_produit, x);
    }));
    const classement = [...parModele.entries()].sort((a, b) => b[1].q - a[1].q || b[1].marge - a[1].marge);
    const sansCout = produits.filter((p) => p.cout === 0).length;
    return {
      nbCommandes: duMois.length, nbPayees: payees.length, ventes, remises, livraison, fabrication, dep, totalDep, aEncaisser, classement, sansCout,
      benefice: ventes + livraison - fabrication - totalDep,
    };
  }, [commandes, depenses, produits, mois]);

  async function ajouterDepense(e: React.FormEvent) {
    e.preventDefault();
    const m = Number(montant);
    if (!libelle.trim() || !(m > 0)) return setErreur("Indiquez ce que c'est et le montant.");
    const date = mois === aujourdhuiISO().slice(0, 7) ? aujourdhuiISO() : `${mois}-01`;
    const { error } = await supabase!.from("depenses").insert({ date, libelle: libelle.trim(), montant: m, categorie: cat });
    if (error) return setErreur("La dépense n'a pas été enregistrée.");
    setLibelle(""); setMontant(""); setErreur("");
    await recharger("depenses");
  }
  async function retirer(id: string) {
    if (!window.confirm("Supprimer cette dépense ?")) return;
    const { error } = await supabase!.from("depenses").delete().eq("id", id);
    if (!error) await recharger("depenses");
  }

  if (!pret) return <p>Chargement…</p>;
  return (
    <section>
      <h1 className="ad__titre">Bilan</h1>
      <label className="champ"><span>Mois</span><input type="month" value={mois} onChange={(e) => setMois(e.target.value || aujourdhuiISO().slice(0, 7))} /></label>

      <dl className="ad__chiffres">
        <div><dt>Ventes encaissées</dt><dd>{r.ventes} ₪</dd></div>
        {r.remises > 0 && <div><dt className="ad__petit">dont déjà déduit en remises</dt><dd className="ad__petit">{r.remises} ₪</dd></div>}
        <div><dt>+ Livraisons encaissées</dt><dd>{r.livraison} ₪</dd></div>
        <div><dt>− Coût de fabrication</dt><dd>{r.fabrication} ₪</dd></div>
        <div><dt>− Dépenses</dt><dd>{r.totalDep} ₪</dd></div>
        <div className="ad__fort"><dt>Bénéfice</dt><dd className={r.benefice < 0 ? "neg" : ""}>{r.benefice} ₪</dd></div>
        <div><dt>Reste à encaisser (toutes dates)</dt><dd>{r.aEncaisser} ₪</dd></div>
        <div><dt>Commandes du mois</dt><dd>{r.nbCommandes} ({r.nbPayees} payées)</dd></div>
      </dl>
      {r.sansCout > 0 && <p className="note">{r.sansCout} modèle(s) sans coût de fabrication : le bénéfice est surestimé. Renseignez-le dans Produits.</p>}

      <h2 className="ad__sous">Dépenses du mois</h2>
      <form className="ad__depense" onSubmit={ajouterDepense}>
        <input aria-label="Dépense" placeholder="Ex : perles turquoise" value={libelle} onChange={(e) => setLibelle(e.target.value)} />
        <input aria-label="Montant en shekels" type="number" inputMode="numeric" min={0} placeholder="₪" value={montant} onChange={(e) => setMontant(e.target.value)} />
        <select aria-label="Catégorie" value={cat} onChange={(e) => setCat(e.target.value)}>{CATEGORIES_DEPENSE.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        <button className="btn btn--plein">Ajouter</button>
      </form>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}
      {r.dep.length === 0 && <p className="ad__vide">Aucune dépense notée ce mois-ci.</p>}
      <ul className="ad__classement">
        {r.dep.map((d) => (
          <li key={d.id}>
            <span>{new Date(d.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} · {d.libelle}</span>
            <span><strong>{d.montant} ₪</strong> <button type="button" className="ad__lien" onClick={() => retirer(d.id)} aria-label={`Supprimer ${d.libelle}`}>✕</button></span>
          </li>
        ))}
      </ul>

      <h2 className="ad__sous">Ventes par modèle</h2>
      <ol className="ad__classement">
        {r.classement.map(([nom, x]) => (
          <li key={nom}><span>{nom}</span><span>{x.q} vendu{x.q > 1 ? "s" : ""} · <strong>{x.marge} ₪</strong> de marge</span></li>
        ))}
      </ol>
      <p className="ad__petit">Les modèles à 0 vente sont en bas : bons candidats pour une promo ou un post Instagram.</p>
    </section>
  );
}
