"use client";

import { useMemo, useState } from "react";
import { useAdmin } from "./AdminData";
import { cleTel, dateCourte, lienTel, sousTotal } from "./types";

type Cliente = { cle: string; nom: string; tel: string; ville: string; n: number; total: number; derniere: string; produits: Map<string, number> };

export default function Clientes() {
  const { commandes, pret } = useAdmin();
  const [q, setQ] = useState("");
  const [tri, setTri] = useState<"meilleures" | "recentes" | "relancer">("meilleures");
  const [ouverte, setOuverte] = useState<string | null>(null);

  const clientes = useMemo(() => {
    const m = new Map<string, Cliente>();
    for (const c of [...commandes].reverse()) {
      if (c.statut === "annulee") continue;
      const cle = cleTel(c.telephone);
      const x = m.get(cle) ?? { cle, nom: c.nom, tel: c.telephone, ville: c.ville, n: 0, total: 0, derniere: c.created_at, produits: new Map() };
      x.nom = c.nom; x.ville = c.ville; x.n += 1; x.total += sousTotal(c) - c.remise; x.derniere = c.created_at;
      c.lignes_commande.forEach((l) => x.produits.set(l.nom_produit, (x.produits.get(l.nom_produit) ?? 0) + l.qte));
      m.set(cle, x);
    }
    return [...m.values()];
  }, [commandes]);

  const il_y_a = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  const t = q.trim().toLowerCase();
  const vues = clientes
    .filter((c) => !t || `${c.nom} ${c.tel} ${c.ville}`.toLowerCase().includes(t))
    .filter((c) => tri !== "relancer" || il_y_a(c.derniere) >= 45)
    .sort((a, b) => (tri === "meilleures" ? b.total - a.total : tri === "recentes" ? b.derniere.localeCompare(a.derniere) : a.derniere.localeCompare(b.derniere)));

  return (
    <section>
      <h1 className="ad__titre">Clientes</h1>
      <p className="ad__petit">{clientes.length} cliente{clientes.length > 1 ? "s" : ""} · {clientes.filter((c) => c.n > 1).length} fidèle{clientes.filter((c) => c.n > 1).length > 1 ? "s" : ""} (2 commandes ou plus)</p>
      <input className="ad__recherche" type="search" placeholder="Chercher une cliente…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Chercher une cliente" />
      <div className="ad__puces" role="group" aria-label="Tri">
        <button type="button" aria-pressed={tri === "meilleures"} onClick={() => setTri("meilleures")}>Meilleures</button>
        <button type="button" aria-pressed={tri === "recentes"} onClick={() => setTri("recentes")}>Récentes</button>
        <button type="button" aria-pressed={tri === "relancer"} onClick={() => setTri("relancer")}>À relancer</button>
      </div>
      {tri === "relancer" && <p className="ad__petit">Pas de commande depuis 45 jours ou plus : un petit message pour les nouveautés ?</p>}
      {!pret && <p>Chargement…</p>}
      {pret && vues.length === 0 && <p className="ad__vide">Aucune cliente ici.</p>}
      <ul className="ad__liste">
        {vues.map((c) => (
          <li key={c.cle} className="ad__carte">
            <button type="button" className="ad__ligne ad__ligne--btn" onClick={() => setOuverte(ouverte === c.cle ? null : c.cle)} aria-expanded={ouverte === c.cle}>
              <span><strong>{c.nom}</strong>{c.n > 1 && <span className="badge">Fidèle</span>}<br /><small>{c.ville} · dernière commande {dateCourte(c.derniere)}</small></span>
              <span className="ad__droite"><strong>{c.total} ₪</strong><small>{c.n} commande{c.n > 1 ? "s" : ""}</small></span>
            </button>
            {ouverte === c.cle && (
              <div className="cc__plus">
                <p className="ad__petit">A acheté : {[...c.produits.entries()].map(([n, q]) => `${q} × ${n}`).join(", ")}</p>
                <div className="ad__actions">
                  <a className="btn btn--contour" href={`https://wa.me/${lienTel(c.tel)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                  <a className="btn btn--contour" href={`tel:${c.tel}`}>{c.tel}</a>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
