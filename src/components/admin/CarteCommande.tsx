"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAdmin } from "./AdminData";
import ModifierCommande from "./ModifierCommande";
import { lienMessage, MODELES, type ModeleMessage } from "./messages";
import {
  coutFabrication, dateHeure, lienTel, libelleStatut, margeCommande, nbColliers, sousTotal, SOURCES, STATUTS,
  type CommandeDB, type Statut,
} from "./types";

const SUIVANT: Partial<Record<Statut, { vers: Statut; label: string }>> = {
  a_confirmer: { vers: "a_faire", label: "Confirmer la commande" },
  a_faire: { vers: "prete", label: "Marquer prête" },
  prete: { vers: "remise", label: "Marquer remise" },
  remise: { vers: "payee", label: "Marquer payée" },
};

export default function CarteCommande({ c, ouverte = false }: { c: CommandeDB; ouverte?: boolean }) {
  const { recharger } = useAdmin();
  const [plus, setPlus] = useState(ouverte);
  const [notes, setNotes] = useState(c.notes_internes);
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [modif, setModif] = useState(false);
  const [vientDeModifier, setVientDeModifier] = useState(false);

  async function maj(champs: Partial<CommandeDB>) {
    setOccupe(true);
    const { error } = await supabase!.from("commandes").update(champs).eq("id", c.id);
    setOccupe(false);
    if (error) setErreur("Le changement n'a pas été enregistré. Réessayez.");
    else { setErreur(""); await recharger("commandes"); }
  }
  async function supprimer() {
    if (!window.confirm(`Supprimer définitivement la commande de ${c.nom} ? Pour la garder dans l'historique, utilisez « Annulée » à la place.`)) return;
    const { error } = await supabase!.from("commandes").delete().eq("id", c.id);
    if (error) setErreur("La suppression a échoué."); else await recharger("commandes");
  }

  const st = sousTotal(c);
  const marge = margeCommande(c);
  const suivant = SUIVANT[c.statut];
  const payee = c.statut === "payee";
  const livraison = c.frais_livraison;

  return (
    <li className={`cc cc--${c.statut}`}>
      <div className="cc__tete">
        <div>
          <strong className="cc__nom">{c.nom}</strong>
          <span className="cc__date">{dateHeure(c.created_at)} · {SOURCES.find((s) => s.id === c.source)?.label ?? c.source}</span>
        </div>
        <span className={`pastille pastille--${c.statut}`}>{libelleStatut(c.statut)}</span>
      </div>

      <ul className="cc__articles">
        {c.lignes_commande.map((l) => (
          <li key={l.id}><span>{l.qte} × {l.nom_produit}</span><span>{l.prix_vendu * l.qte} ₪</span></li>
        ))}
      </ul>

      <div className="cc__ou">
        <p><b>{c.ville}</b> · {c.adresse}</p>
        <p>
          <a href={`tel:${c.telephone}`}>{c.telephone}</a>
          {c.cadeau && <span className="badge">Cadeau</span>}
          {c.modifiee_le && <span className="badge">Modifiée</span>}
          {c.langue !== "fr" && <span className="badge">{c.langue === "he" ? "Hébreu" : "Anglais"}</span>}
        </p>
        {c.remarque && <p className="cc__remarque">« {c.remarque} »</p>}
      </div>

      <div className="cc__argent">
        <div className="cc__paiement">
          <span>{c.paiement === "bit" ? "Bit" : "Espèces"}</span>
          {payee ? <span className="ok">Payé{c.paye_le ? ` le ${new Date(c.paye_le).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}` : ""}</span> : c.statut === "annulee" ? null : <span className="du">À encaisser</span>}
        </div>
        <div className="cc__total">{c.total} ₪{livraison == null && <small> + livraison</small>}</div>
      </div>

      <div className="cc__actions">
        {suivant && <button type="button" className="btn btn--plein" disabled={occupe} onClick={() => maj({ statut: suivant.vers })}>{suivant.label}</button>}
        <a className="btn btn--contour" href={`https://wa.me/${lienTel(c.telephone)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <button type="button" className="btn btn--contour" onClick={() => setPlus(!plus)} aria-expanded={plus}>{plus ? "Moins" : "Détails"}</button>
      </div>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}

      {plus && (
        <div className="cc__plus">
          {vientDeModifier && (
            <p className="champ__ok" role="status">
              Commande modifiée. <a href={lienMessage("modifiee", c)} target="_blank" rel="noopener noreferrer">Prévenir la cliente sur WhatsApp</a>
            </p>
          )}

          {modif ? (
            <ModifierCommande c={c} fermer={() => setModif(false)} apres={setVientDeModifier} />
          ) : (
            <>
              {c.statut !== "annulee" && c.statut !== "payee" && (
                <div className="cc__outils">
                  <button type="button" className="btn btn--contour" onClick={() => { setVientDeModifier(false); setModif(true); }}>Modifier</button>
                  <select aria-label="Écrire à la cliente dans sa langue" value="" onChange={(e) => { const m = e.target.value as ModeleMessage; if (m) window.open(lienMessage(m, c), "_blank", "noopener,noreferrer"); }}>
                    <option value="">Écrire…</option>
                    {MODELES.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                  </select>
                </div>
              )}

              <dl className="cc__chiffres">
                <div><dt>Colliers ({nbColliers(c)})</dt><dd>{st} ₪</dd></div>
                {c.remise > 0 && <div><dt>Remise{c.code_promo ? ` (${c.code_promo})` : ""}</dt><dd>−{c.remise} ₪</dd></div>}
                <div><dt>Livraison</dt><dd>{livraison == null ? "à confirmer" : `${livraison} ₪`}</dd></div>
                <div className="cc__discret"><dt>Coût de fabrication</dt><dd>{coutFabrication(c)} ₪</dd></div>
                <div className="cc__marge"><dt>Marge sur les colliers</dt><dd>{marge} ₪</dd></div>
              </dl>
              {livraison == null && (
                <label className="champ">
                  <span>Frais de livraison convenus (₪)</span>
                  <input type="number" inputMode="numeric" min={0} defaultValue="" placeholder="ex : 70"
                    onBlur={(e) => { const v = e.target.value; if (v !== "") void maj({ frais_livraison: Number(v), total: st - c.remise + Number(v) }); }} />
                </label>
              )}
              <label className="champ">
                <span>Mes notes (privées)</span>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== c.notes_internes && maj({ notes_internes: notes })} placeholder="Ex : couleur plus claire, à livrer jeudi…" />
              </label>

              <details className="cc__avance">
                <summary>Plus d&rsquo;options</summary>
                <div className="cc__avance-contenu">
                  <label className="champ">
                    <span>Changer le statut</span>
                    <select value={c.statut} onChange={(e) => maj({ statut: e.target.value as Statut })}>
                      {STATUTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </label>
                  <label className="champ">
                    <span>Mode de paiement</span>
                    <select value={c.paiement} onChange={(e) => maj({ paiement: e.target.value as "bit" | "especes" })}>
                      <option value="bit">Bit</option>
                      <option value="especes">Espèces</option>
                    </select>
                  </label>
                  {c.statut !== "annulee" && c.statut !== "payee" && (
                    <button type="button" className="btn btn--contour" onClick={() => { if (window.confirm(`Annuler la commande de ${c.nom} ? Elle reste dans l'historique.`)) void maj({ statut: "annulee" }); }}>Annuler cette commande</button>
                  )}
                  <button type="button" className="ad__lien ad__danger" onClick={supprimer}>Supprimer définitivement</button>
                </div>
              </details>
            </>
          )}
        </div>
      )}
    </li>
  );
}
