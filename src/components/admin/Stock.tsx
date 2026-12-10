"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAdmin } from "./AdminData";
import { CATEGORIES_STOCK, type MatiereDB } from "./types";

const vide = { nom: "", categorie: "perles", qte: 0, seuil: 5, unite: "pièces", fournisseur: "" };

export default function Stock() {
  const { matieres, pret, recharger } = useAdmin();
  const [edition, setEdition] = useState<(Partial<MatiereDB> & typeof vide) | null>(null);
  const [erreur, setErreur] = useState("");

  async function ajuster(m: MatiereDB, delta: number) {
    const qte = Math.max(0, m.qte + delta);
    const { error } = await supabase!.from("matieres").update({ qte, maj: new Date().toISOString() }).eq("id", m.id);
    if (error) setErreur("Le changement n'a pas été enregistré."); else { setErreur(""); await recharger("matieres"); }
  }

  if (edition) return <FormStock initial={edition} fermer={() => setEdition(null)} />;

  const bas = matieres.filter((m) => m.qte <= m.seuil);
  return (
    <section>
      <div className="ad__entete">
        <h1 className="ad__titre">Stock</h1>
        <button type="button" className="btn btn--plein" onClick={() => setEdition({ ...vide })}>+ Ajouter</button>
      </div>
      <p className="ad__petit">Vos perles, pendentifs et fournitures. Touchez + ou − quand vous en utilisez ou en rachetez.</p>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}
      {bas.length > 0 && (
        <div className="ad__alerte" role="status">
          <strong>À racheter ({bas.length})</strong>
          <p>{bas.map((m) => `${m.nom} (${m.qte})`).join(" · ")}</p>
        </div>
      )}
      {!pret && <p>Chargement…</p>}
      {pret && matieres.length === 0 && <p className="ad__vide">Rien en stock pour l&rsquo;instant. Ajoutez vos perles, pendentifs et fermoirs avec leur quantité : l&rsquo;application vous prévient quand il faut en racheter.</p>}
      {CATEGORIES_STOCK.map((cat) => {
        const items = matieres.filter((m) => m.categorie === cat.id);
        if (items.length === 0) return null;
        return (
          <div key={cat.id}>
            <h2 className="ad__sous">{cat.label}</h2>
            <ul className="ad__liste">
              {items.map((m) => (
                <li key={m.id} className={`ad__stock${m.qte <= m.seuil ? " ad__stock--bas" : ""}`}>
                  <button type="button" className="ad__stock__nom" onClick={() => setEdition(m)}>
                    <strong>{m.nom}</strong>
                    <small>{m.qte <= m.seuil ? "À racheter" : `Alerte à ${m.seuil}`}{m.fournisseur ? ` · ${m.fournisseur}` : ""}</small>
                  </button>
                  <div className="qte" role="group" aria-label={`Quantité de ${m.nom}`}>
                    <button type="button" aria-label="Une de moins" onClick={() => ajuster(m, -1)}>−</button>
                    <span>{m.qte}</span>
                    <button type="button" aria-label="Une de plus" onClick={() => ajuster(m, 1)}>+</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

function FormStock({ initial, fermer }: { initial: Partial<MatiereDB> & typeof vide; fermer: () => void }) {
  const { recharger } = useAdmin();
  const [m, setM] = useState(initial);
  const [erreur, setErreur] = useState("");
  const [charge, setCharge] = useState(false);
  const maj = <K extends keyof typeof m>(k: K, v: (typeof m)[K]) => setM((x) => ({ ...x, [k]: v }));

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    if (!m.nom.trim()) return setErreur("Indiquez un nom.");
    setCharge(true);
    const ligne = { nom: m.nom.trim(), categorie: m.categorie, qte: Number(m.qte) || 0, seuil: Number(m.seuil) || 0, unite: m.unite.trim() || "pièces", fournisseur: m.fournisseur.trim(), maj: new Date().toISOString() };
    const { error } = m.id ? await supabase!.from("matieres").update(ligne).eq("id", m.id) : await supabase!.from("matieres").insert(ligne);
    if (error) { setErreur("L'enregistrement a échoué."); setCharge(false); } else { await recharger("matieres"); fermer(); }
  }
  async function supprimer() {
    if (!m.id || !window.confirm(`Supprimer « ${m.nom} » du stock ?`)) return;
    const { error } = await supabase!.from("matieres").delete().eq("id", m.id);
    if (error) setErreur("La suppression a échoué."); else { await recharger("matieres"); fermer(); }
  }

  return (
    <form className="ad__form" onSubmit={enregistrer}>
      <h1 className="ad__titre">{m.id ? m.nom : "Nouvelle matière"}</h1>
      <label className="champ"><span>Nom</span><input value={m.nom} onChange={(e) => maj("nom", e.target.value)} placeholder="Perles turquoise 6 mm" required /></label>
      <label className="champ"><span>Catégorie</span>
        <select value={m.categorie} onChange={(e) => maj("categorie", e.target.value)}>{CATEGORIES_STOCK.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
      </label>
      <div className="ad__duo">
        <label className="champ"><span>Quantité en stock</span><input type="number" inputMode="numeric" min={0} value={m.qte} onChange={(e) => maj("qte", e.target.value as unknown as number)} /></label>
        <label className="champ"><span>Alerte à partir de</span><input type="number" inputMode="numeric" min={0} value={m.seuil} onChange={(e) => maj("seuil", e.target.value as unknown as number)} /></label>
      </div>
      <div className="ad__duo">
        <label className="champ"><span>Unité</span><input value={m.unite} onChange={(e) => maj("unite", e.target.value)} placeholder="pièces, brins, g…" /></label>
        <label className="champ"><span>Fournisseur</span><input value={m.fournisseur} onChange={(e) => maj("fournisseur", e.target.value)} /></label>
      </div>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}
      <div className="ad__barre">
        <button type="button" className="btn btn--contour" onClick={fermer} disabled={charge}>Annuler</button>
        <button className="btn btn--plein" disabled={charge}>Enregistrer</button>
      </div>
      {m.id && <button type="button" className="ad__lien ad__danger" onClick={supprimer}>Supprimer</button>}
    </form>
  );
}
