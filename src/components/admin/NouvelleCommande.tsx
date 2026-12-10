"use client";

import { useState } from "react";
import { site } from "@/config/site";
import { supabase } from "@/lib/supabase";
import { useAdmin } from "./AdminData";
import { SOURCES } from "./types";

type Ligne = { produitId: string; qte: number };

export default function NouvelleCommande({ fermer }: { fermer: () => void }) {
  const { produits, recharger } = useAdmin();
  const dispo = produits.filter((p) => p.disponible);
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [ville, setVille] = useState("");
  const [adresse, setAdresse] = useState("");
  const [source, setSource] = useState("instagram");
  const [paiement, setPaiement] = useState<"bit" | "especes">("bit");
  const [lignes, setLignes] = useState<Ligne[]>([{ produitId: dispo[0]?.id ?? "", qte: 1 }]);
  const [frais, setFrais] = useState<string>("");
  const [remise, setRemise] = useState("");
  const [notes, setNotes] = useState("");
  const [erreur, setErreur] = useState("");
  const [charge, setCharge] = useState(false);

  const fraisAuto = site.villesTarifees.includes(ville) ? site.livraisonPrix : null;
  const fraisFinal = frais !== "" ? Number(frais) : fraisAuto;
  const st = lignes.reduce((t, l) => t + (produits.find((p) => p.id === l.produitId)?.prix ?? 0) * l.qte, 0);
  const total = st - (Number(remise) || 0) + (fraisFinal ?? 0);

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    if (!nom.trim() || !tel.trim() || !ville.trim()) return setErreur("Indiquez au moins le nom, le téléphone et la ville.");
    if (lignes.some((l) => !l.produitId)) return setErreur("Choisissez un collier pour chaque ligne.");
    setCharge(true);
    const id = crypto.randomUUID();
    const { error } = await supabase!.from("commandes").insert({
      id, nom: nom.trim(), telephone: tel.trim(), ville: ville.trim(), adresse: adresse.trim() || "—", remarque: "", cadeau: false,
      paiement, statut: "a_faire", frais_livraison: fraisFinal, total, source, notes_internes: notes.trim(), remise: Number(remise) || 0,
    });
    if (!error) {
      const { error: e2 } = await supabase!.from("lignes_commande").insert(
        lignes.map((l) => {
          const p = produits.find((x) => x.id === l.produitId)!;
          return { commande_id: id, produit_id: p.id, nom_produit: p.nom, qte: l.qte, prix_vendu: p.prix, cout: p.cout };
        }),
      );
      if (e2) { await supabase!.from("commandes").delete().eq("id", id); return fin("Les articles n'ont pas pu être enregistrés."); }
      await recharger("commandes");
      fermer();
    } else fin("La commande n'a pas été enregistrée.");
    function fin(m: string) { setErreur(m); setCharge(false); }
  }

  return (
    <form className="ad__form" onSubmit={enregistrer}>
      <h1 className="ad__titre">Nouvelle commande</h1>
      <p className="ad__petit">Pour noter une commande reçue par Instagram, WhatsApp ou en main propre.</p>
      <Ch label="Nom de la cliente"><input value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="off" required /></Ch>
      <Ch label="Téléphone"><input type="tel" inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} required /></Ch>
      <div className="ad__duo">
        <Ch label="Ville"><input list="villes" value={ville} onChange={(e) => setVille(e.target.value)} required /><datalist id="villes">{site.villesTarifees.map((v) => <option key={v} value={v} />)}</datalist></Ch>
        <Ch label="Reçue par">
          <select value={source} onChange={(e) => setSource(e.target.value)}>{SOURCES.filter((s) => s.id !== "site").map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
        </Ch>
      </div>
      <Ch label="Adresse"><input value={adresse} onChange={(e) => setAdresse(e.target.value)} /></Ch>

      <fieldset className="ad__lignes">
        <legend>Colliers</legend>
        {lignes.map((l, i) => (
          <div key={i} className="ad__ligne-saisie">
            <select aria-label="Collier" value={l.produitId} onChange={(e) => setLignes(lignes.map((x, j) => (j === i ? { ...x, produitId: e.target.value } : x)))}>
              {dispo.map((p) => <option key={p.id} value={p.id}>{p.nom} — {p.prix} ₪</option>)}
            </select>
            <input aria-label="Quantité" type="number" inputMode="numeric" min={1} max={10} value={l.qte} onChange={(e) => setLignes(lignes.map((x, j) => (j === i ? { ...x, qte: Math.max(1, Number(e.target.value) || 1) } : x)))} />
            {lignes.length > 1 && <button type="button" className="ad__lien" onClick={() => setLignes(lignes.filter((_, j) => j !== i))} aria-label="Retirer cette ligne">✕</button>}
          </div>
        ))}
        <button type="button" className="ad__lien" onClick={() => setLignes([...lignes, { produitId: dispo[0]?.id ?? "", qte: 1 }])}>+ Ajouter un collier</button>
      </fieldset>

      <div className="ad__duo">
        <Ch label={`Livraison (₪)${fraisAuto != null ? " — auto" : ""}`}><input type="number" inputMode="numeric" min={0} value={frais} onChange={(e) => setFrais(e.target.value)} placeholder={fraisAuto != null ? String(fraisAuto) : "à convenir"} /></Ch>
        <Ch label="Remise (₪)"><input type="number" inputMode="numeric" min={0} value={remise} onChange={(e) => setRemise(e.target.value)} placeholder="0" /></Ch>
      </div>
      <Ch label="Paiement">
        <select value={paiement} onChange={(e) => setPaiement(e.target.value as "bit" | "especes")}><option value="bit">Bit</option><option value="especes">Espèces</option></select>
      </Ch>
      <Ch label="Notes (privées)"><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></Ch>

      <p className="ad__total">Total : <strong>{total} ₪</strong>{fraisFinal == null && " + livraison à convenir"}</p>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}
      <div className="ad__barre">
        <button type="button" className="btn btn--contour" onClick={fermer} disabled={charge}>Annuler</button>
        <button className="btn btn--plein" disabled={charge}>{charge ? "Enregistrement…" : "Enregistrer"}</button>
      </div>
    </form>
  );
}

function Ch({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="champ"><span>{label}</span>{children}</label>;
}
