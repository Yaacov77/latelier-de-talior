"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAdmin } from "./AdminData";

export default function CodesPromo() {
  const { codes, pret, recharger } = useAdmin();
  const [code, setCode] = useState("");
  const [pourcent, setPourcent] = useState("15");
  const [fin, setFin] = useState("");
  const [erreur, setErreur] = useState("");

  async function ajouter(e: React.FormEvent) {
    e.preventDefault();
    const p = Number(pourcent);
    if (!/^[A-Za-z0-9]{3,20}$/.test(code.trim())) return setErreur("Le code doit faire 3 à 20 lettres ou chiffres, sans espace.");
    if (!(p >= 1 && p <= 90)) return setErreur("Le pourcentage doit être entre 1 et 90.");
    const { error } = await supabase!.from("codes_promo").insert({ code: code.trim().toUpperCase(), pourcent: p, actif: true, fin: fin || null });
    if (error) return setErreur(error.code === "23505" ? "Ce code existe déjà." : "Le code n'a pas été enregistré.");
    setCode(""); setFin(""); setErreur("");
    await recharger("codes");
  }
  async function basculer(c: string, actif: boolean) {
    await supabase!.from("codes_promo").update({ actif: !actif }).eq("code", c);
    await recharger("codes");
  }
  async function retirer(c: string) {
    if (!window.confirm(`Supprimer le code ${c} ?`)) return;
    await supabase!.from("codes_promo").delete().eq("code", c);
    await recharger("codes");
  }

  return (
    <section>
      <h1 className="ad__titre">Codes promo</h1>
      <p className="ad__petit">Les clientes saisissent le code sur la page de commande du site : la remise est calculée automatiquement. Parfait pour une promo Instagram.</p>
      <form className="ad__form" onSubmit={ajouter}>
        <div className="ad__duo">
          <label className="champ"><span>Code</span><input value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" placeholder="HANOUCCA15" /></label>
          <label className="champ"><span>Remise (%)</span><input type="number" inputMode="numeric" min={1} max={90} value={pourcent} onChange={(e) => setPourcent(e.target.value)} /></label>
        </div>
        <label className="champ"><span>Valable jusqu&rsquo;au (facultatif)</span><input type="date" value={fin} onChange={(e) => setFin(e.target.value)} /></label>
        {erreur && <p className="champ__err" role="alert">{erreur}</p>}
        <button className="btn btn--plein btn--large">Créer le code</button>
      </form>
      {!pret && <p>Chargement…</p>}
      <ul className="ad__liste">
        {codes.map((c) => (
          <li key={c.code} className="ad__carte">
            <div className="ad__ligne"><strong>{c.code}</strong><span>−{c.pourcent} %</span></div>
            <p className="ad__petit">{c.fin ? `Jusqu'au ${new Date(c.fin).toLocaleDateString("fr-FR")}` : "Sans date de fin"} · {c.actif ? "Actif" : "Désactivé"}</p>
            <div className="ad__actions">
              <button type="button" className="btn btn--contour" onClick={() => basculer(c.code, c.actif)}>{c.actif ? "Désactiver" : "Réactiver"}</button>
              <button type="button" className="ad__lien ad__danger" onClick={() => retirer(c.code)}>Supprimer</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
