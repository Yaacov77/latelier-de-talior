"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAdmin } from "./AdminData";
import type { CommandeDB } from "./types";

type Ligne = { cle: string; produitId: string | null; nom: string; qte: number; prix: number; cout: number };

export default function ModifierCommande({ c, fermer, apres }: { c: CommandeDB; fermer: () => void; apres: (modifiee: boolean) => void }) {
  const { produits, recharger } = useAdmin();
  const [lignes, setLignes] = useState<Ligne[]>(
    c.lignes_commande.map((l) => ({ cle: l.id, produitId: l.produit_id, nom: l.nom_produit, qte: l.qte, prix: l.prix_vendu, cout: l.cout })),
  );
  const [code, setCode] = useState(c.code_promo ?? "");
  const [codeOk, setCodeOk] = useState<string>("");
  const [remise, setRemise] = useState(String(c.remise));
  const [frais, setFrais] = useState(c.frais_livraison == null ? "" : String(c.frais_livraison));
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState("");
  const [charge, setCharge] = useState(false);

  const st = lignes.reduce((t, l) => t + l.prix * l.qte, 0);
  const r = Math.min(Number(remise) || 0, st);
  const total = st - r + (frais === "" ? 0 : Number(frais));

  function changerProduit(i: number, id: string) {
    const p = produits.find((x) => x.id === id);
    if (!p) return;
    setLignes(lignes.map((l, j) => (j === i ? { ...l, produitId: p.id, nom: p.nom, prix: p.prix, cout: p.cout } : l)));
  }
  function ajouter() {
    const p = produits.find((x) => x.disponible) ?? produits[0];
    if (!p) return;
    setLignes([...lignes, { cle: crypto.randomUUID(), produitId: p.id, nom: p.nom, qte: 1, prix: p.prix, cout: p.cout }]);
  }
  async function appliquerCode() {
    setCodeOk("");
    const saisi = code.trim();
    if (!saisi) { setRemise("0"); return; }
    const { data, error } = await supabase!.rpc("verifier_code", { p_code: saisi });
    const pourcent = Number(data) || 0;
    if (error || pourcent === 0) { setCodeOk("Code inconnu, expiré ou désactivé."); return; }
    setRemise(String(Math.round((st * pourcent) / 100)));
    setCodeOk(`Code valable : −${pourcent} %.`);
  }

  async function enregistrer() {
    if (lignes.length === 0) return setErreur("Il faut au moins un collier.");
    setCharge(true); setErreur("");
    const sb = supabase!;
    const nouvelles = lignes.map((l) => ({ commande_id: c.id, produit_id: l.produitId, nom_produit: l.nom, qte: l.qte, prix_vendu: l.prix, cout: l.cout }));
    // 1) on ajoute les nouvelles lignes, 2) on retire les anciennes : en cas d'échec, rien n'est perdu.
    const ins = await sb.from("lignes_commande").insert(nouvelles).select("id");
    if (ins.error) { setCharge(false); return setErreur("Les articles n'ont pas pu être enregistrés. Rien n'a changé."); }
    const del = await sb.from("lignes_commande").delete().in("id", c.lignes_commande.map((l) => l.id));
    if (del.error) {
      await sb.from("lignes_commande").delete().in("id", (ins.data ?? []).map((x: { id: string }) => x.id));
      setCharge(false);
      return setErreur("La modification a échoué. Rien n'a changé.");
    }
    const saisi = code.trim().toUpperCase();
    const codeFinal = saisi === "" ? null : codeOk.startsWith("Code valable") || saisi === (c.code_promo ?? "") ? saisi : c.code_promo;
    const date = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    const resume = lignes.map((l) => `${l.qte}×${l.nom}`).join(", ");
    const note = `[Modifiée le ${date}${motif.trim() ? ` : ${motif.trim()}` : ""}] Avant : ${c.lignes_commande.map((l) => `${l.qte}×${l.nom_produit}`).join(", ")} → Maintenant : ${resume}`;
    const up = await sb.from("commandes").update({
      remise: r, code_promo: codeFinal,
      frais_livraison: frais === "" ? null : Number(frais), total,
      notes_internes: c.notes_internes ? `${c.notes_internes}\n${note}` : note,
      modifiee_le: new Date().toISOString(),
    }).eq("id", c.id);
    setCharge(false);
    if (up.error) return setErreur("Les articles sont changés, mais le total n'a pas été enregistré. Rouvrez la commande et réessayez.");
    await recharger("commandes");
    apres(true);
    fermer();
  }

  return (
    <div className="cc__modif">
      <h3 className="ad__sous">Modifier la commande</h3>
      <fieldset className="ad__lignes">
        <legend>Colliers</legend>
        {lignes.map((l, i) => (
          <div key={l.cle} className="ad__ligne-saisie">
            <select aria-label="Collier" value={l.produitId ?? ""} onChange={(e) => changerProduit(i, e.target.value)}>
              {l.produitId == null && <option value="">{l.nom}</option>}
              {produits.filter((p) => p.disponible || p.id === l.produitId).map((p) => <option key={p.id} value={p.id}>{p.nom} — {p.prix} ₪{p.disponible ? "" : " (indisponible)"}</option>)}
            </select>
            <input aria-label="Quantité" type="number" inputMode="numeric" min={1} max={10} value={l.qte} onChange={(e) => setLignes(lignes.map((x, j) => (j === i ? { ...x, qte: Math.min(10, Math.max(1, Number(e.target.value) || 1)) } : x)))} />
            {lignes.length > 1 && <button type="button" className="ad__lien" onClick={() => setLignes(lignes.filter((_, j) => j !== i))} aria-label="Retirer ce collier">✕</button>}
          </div>
        ))}
        <button type="button" className="ad__lien" onClick={ajouter}>+ Ajouter un collier</button>
      </fieldset>

      <label className="champ">
        <span>Code promo</span>
        <div className="code">
          <input value={code} onChange={(e) => { setCode(e.target.value); setCodeOk(""); }} autoCapitalize="characters" autoComplete="off" placeholder="ex : BIENVENUE" />
          <button type="button" className="btn btn--contour" onClick={appliquerCode}>Appliquer</button>
        </div>
        {codeOk && <small>{codeOk}</small>}
      </label>
      <div className="ad__duo">
        <label className="champ"><span>Remise (₪)</span><input type="number" inputMode="numeric" min={0} value={remise} onChange={(e) => setRemise(e.target.value)} /></label>
        <label className="champ"><span>Livraison (₪)</span><input type="number" inputMode="numeric" min={0} value={frais} onChange={(e) => setFrais(e.target.value)} placeholder="à confirmer" /></label>
      </div>
      <label className="champ">
        <span>Raison du changement (pour mes notes)</span>
        <input value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="ex : plus de perles roses, la cliente prend Chaya" />
      </label>

      <p className="ad__total">Nouveau total : <strong>{total} ₪</strong>{frais === "" && " + livraison à convenir"} <small>(avant : {c.total} ₪)</small></p>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}
      <div className="ad__barre">
        <button type="button" className="btn btn--contour" onClick={fermer} disabled={charge}>Annuler</button>
        <button type="button" className="btn btn--plein" onClick={enregistrer} disabled={charge}>{charge ? "Enregistrement…" : "Enregistrer"}</button>
      </div>
    </div>
  );
}
