"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { lienInstagramDM, lienWhatsApp, site } from "@/config/site";
import { localise } from "@/data/produits";
import { useLang } from "@/i18n/LangProvider";
import { useCatalogue } from "@/lib/catalogue";
import { chemin } from "@/lib/chemin";
import { fraisLivraison, lignesDepuis, messageCommande, sousTotal, telephoneValide, villeFinale, type Client } from "@/lib/commande";
import { QTE_MAX, usePanier } from "@/lib/panier";
import { IconInstagram, IconWhatsApp } from "./Icons";
import Lien from "./Lien";

const vide: Client = { nom: "", telephone: "", ville: "", autreVille: "", adresse: "", remarque: "", paiement: "bit", cadeau: false, code: "" };
type Erreurs = Partial<Record<keyof Client, string>>;
const supabaseOk = !!process.env.NEXT_PUBLIC_SUPABASE_URL;

export default function CommandeForm() {
  const { lang, t } = useLang();
  const c18 = t.commande;
  const { items, pret, changerQte, retirer, vider } = usePanier();
  const [c, setC] = useState<Client>(vide);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [message, setMessage] = useState<string | null>(null);
  const [copie, setCopie] = useState(false);
  const [termine, setTermine] = useState(false);
  const [pourcent, setPourcent] = useState(0);
  const [etatCode, setEtatCode] = useState<"" | "ok" | "ko">("");

  const catalogue = useCatalogue();
  const lignes = useMemo(() => lignesDepuis(items, catalogue), [items, catalogue]);
  const [idCommande] = useState(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : ""));
  const st = sousTotal(lignes);
  const remise = Math.round((st * pourcent) / 100);
  const frais = c.ville ? fraisLivraison(c.ville) : undefined;
  const maj = <K extends keyof Client>(k: K, v: Client[K]) => setC((x) => ({ ...x, [k]: v }));

  if (termine) {
    return (
      <div className="commande__fin">
        <p className="fiche__hebreu" lang="he" dir="rtl">תודה</p>
        <h2 className="section__titre">{c18.merci}</h2>
        <p>{c18.merciTexte}</p>
        <div className="order">
          <Lien href="/#creations" className="btn btn--plein">{c18.retourCreations}</Lien>
          <a className="btn btn--contour" href={lienWhatsApp(c18.msgModifier(c.nom.trim())) ?? lienInstagramDM} target="_blank" rel="noopener noreferrer">{c18.modifier}</a>
        </div>
      </div>
    );
  }
  if (!pret) return <p aria-live="polite">{c18.chargement}</p>;
  if (lignes.length === 0) {
    return (
      <div className="commande__vide">
        <p>{c18.vide}</p>
        <Lien href="/#creations" className="btn btn--plein">{t.fiche.voir}</Lien>
      </div>
    );
  }

  async function appliquerCode() {
    if (!c.code.trim() || !supabaseOk) return;
    const { supabase } = await import("@/lib/supabase");
    const { data, error } = await supabase!.rpc("verifier_code", { p_code: c.code });
    const p = error ? 0 : Number(data) || 0;
    setPourcent(p);
    setEtatCode(p > 0 ? "ok" : "ko");
  }

  function valider(): boolean {
    const e: Erreurs = {};
    if (!c.nom.trim()) e.nom = c18.erreurs.nom;
    if (!telephoneValide(c.telephone)) e.telephone = c18.erreurs.tel;
    if (!c.ville) e.ville = c18.erreurs.ville;
    if (c.ville === "Autre" && !c.autreVille.trim()) e.autreVille = c18.erreurs.autreVille;
    if (!c.adresse.trim()) e.adresse = c18.erreurs.adresse;
    setErreurs(e);
    const premier = (["nom", "telephone", "ville", "autreVille", "adresse"] as const).find((k) => e[k]);
    if (premier) document.getElementById(`champ-${premier}`)?.focus();
    return !premier;
  }

  async function enregistrer() {
    if (!supabaseOk || !idCommande) return;
    const { supabase } = await import("@/lib/supabase");
    if (!supabase) return;
    await supabase.rpc("passer_commande", {
      p_id: idCommande,
      p_client: { nom: c.nom, telephone: c.telephone, ville: villeFinale(c), adresse: c.adresse, remarque: c.remarque, cadeau: c.cadeau, paiement: c.paiement, code_promo: etatCode === "ok" ? c.code : "", langue: lang },
      p_lignes: lignes.map((l) => ({ slug: l.produit.slug, qte: l.qte })),
    });
  }

  function envoyer(ev: React.FormEvent) {
    ev.preventDefault();
    if (!valider()) return;
    void enregistrer();
    setMessage(messageCommande(lignes, c, etatCode === "ok" ? pourcent : 0, lang));
    setTimeout(() => document.getElementById("envoi")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  async function copier() {
    if (!message) return;
    try { await navigator.clipboard.writeText(message); setCopie(true); } catch { setCopie(false); }
  }

  const wa = message ? lienWhatsApp(message) : null;
  const total = frais == null ? null : st - remise + frais;

  return (
    <>
      <p className="commande__intro">{c18.intro}</p>
      <div className="commande__grille">
        <div>
          <ul className="lignes">
            {lignes.map(({ produit, qte }) => {
              const p = localise(produit, lang);
              return (
                <li key={p.slug} className="ligne">
                  <Lien href={`/creations/${p.slug}/`} className="ligne__photo"><Image src={chemin(p.photo)} alt="" fill sizes="80px" /></Lien>
                  <div className="ligne__infos">
                    <Lien href={`/creations/${p.slug}/`} className="ligne__nom">{p.nom}</Lien>
                    <span className="ligne__prix">{p.prix} ₪</span>
                    <div className="qte">
                      <button type="button" aria-label={c18.moins(p.nom)} onClick={() => changerQte(p.slug, qte - 1)}>−</button>
                      <span aria-live="polite" aria-label={c18.quantite(qte)}>{qte}</span>
                      <button type="button" aria-label={c18.plus(p.nom)} disabled={qte >= QTE_MAX} onClick={() => changerQte(p.slug, qte + 1)}>+</button>
                    </div>
                  </div>
                  <div className="ligne__fin">
                    <strong>{(p.prix ?? 0) * qte} ₪</strong>
                    <button type="button" className="lien" onClick={() => retirer(p.slug)}>{c18.retirer}</button>
                  </div>
                </li>
              );
            })}
          </ul>
          <Lien href="/#creations" className="retour">{c18.ajoutez}</Lien>
        </div>

        <form className="formulaire" onSubmit={envoyer} noValidate>
          <h2 className="formulaire__titre">{c18.coordonnees}</h2>
          <Champ id="nom" label={c18.nom} erreur={erreurs.nom}>
            <input id="champ-nom" value={c.nom} onChange={(e) => maj("nom", e.target.value)} autoComplete="name" required aria-invalid={!!erreurs.nom} aria-describedby={erreurs.nom ? "err-nom" : undefined} />
          </Champ>
          <Champ id="telephone" label={c18.tel} erreur={erreurs.telephone}>
            <input id="champ-telephone" type="tel" inputMode="tel" dir="ltr" value={c.telephone} onChange={(e) => maj("telephone", e.target.value)} autoComplete="tel" required aria-invalid={!!erreurs.telephone} aria-describedby={erreurs.telephone ? "err-telephone" : undefined} />
          </Champ>
          <Champ id="ville" label={c18.ville} erreur={erreurs.ville}>
            <select id="champ-ville" value={c.ville} onChange={(e) => maj("ville", e.target.value)} required aria-invalid={!!erreurs.ville} aria-describedby={erreurs.ville ? "err-ville" : undefined}>
              <option value="">{c18.choisir}</option>
              {site.villesTarifees.map((v) => <option key={v} value={v}>{v}</option>)}
              <option value="Autre">{c18.autreVille}</option>
            </select>
          </Champ>
          {c.ville === "Autre" && (
            <Champ id="autreVille" label={c18.votreVille} erreur={erreurs.autreVille}>
              <input id="champ-autreVille" value={c.autreVille} onChange={(e) => maj("autreVille", e.target.value)} autoComplete="address-level2" aria-invalid={!!erreurs.autreVille} aria-describedby={erreurs.autreVille ? "err-autreVille" : undefined} />
            </Champ>
          )}
          <Champ id="adresse" label={c18.adresse} erreur={erreurs.adresse}>
            <input id="champ-adresse" value={c.adresse} onChange={(e) => maj("adresse", e.target.value)} autoComplete="street-address" required aria-invalid={!!erreurs.adresse} aria-describedby={erreurs.adresse ? "err-adresse" : undefined} />
          </Champ>
          <label className="case"><input type="checkbox" checked={c.cadeau} onChange={(e) => maj("cadeau", e.target.checked)} /> {c18.cadeau}</label>
          <Champ id="remarque" label={c18.remarque}>
            <textarea id="champ-remarque" rows={3} value={c.remarque} onChange={(e) => maj("remarque", e.target.value)} />
          </Champ>

          {supabaseOk && (
            <div className="champ">
              <label htmlFor="champ-code">{c18.code}</label>
              <div className="code">
                <input id="champ-code" dir="ltr" value={c.code} autoCapitalize="characters" autoComplete="off" onChange={(e) => { maj("code", e.target.value); setEtatCode(""); setPourcent(0); }} />
                <button type="button" className="btn btn--contour" onClick={appliquerCode}>{c18.appliquer}</button>
              </div>
              {etatCode === "ok" && <p className="champ__ok" role="status">{c18.codeOk(pourcent)}</p>}
              {etatCode === "ko" && <p className="champ__err" role="status">{c18.codeKo}</p>}
            </div>
          )}

          <fieldset className="paiement">
            <legend>{c18.paiement}</legend>
            <label><input type="radio" name="paiement" checked={c.paiement === "bit"} onChange={() => maj("paiement", "bit")} /> {c18.bit}</label>
            <label><input type="radio" name="paiement" checked={c.paiement === "especes"} onChange={() => maj("paiement", "especes")} /> {c18.especes}</label>
          </fieldset>

          <dl className="totaux">
            <div><dt>{c18.sousTotal}</dt><dd>{st} ₪</dd></div>
            {remise > 0 && <div><dt>{c18.remise}</dt><dd>−{remise} ₪</dd></div>}
            <div><dt>{c18.livraison}</dt><dd>{frais === undefined ? c18.selonVille : frais == null ? c18.aConfirmer : `${frais} ₪`}</dd></div>
            <div className="totaux__total"><dt>{c18.total}</dt><dd>{total != null ? `${total} ₪` : c18.plusLivraison(st - remise)}</dd></div>
          </dl>
          {frais === null && <p className="note">{c18.noteHors}</p>}

          <button type="submit" className="btn btn--plein btn--large">{c18.preparer}</button>

          {message && (
            <div className="envoi" id="envoi" role="region" aria-label={c18.envoiTitre}>
              <h3>{c18.envoiTitre}</h3>
              <p>{c18.envoiTexte}</p>
              <div className="order">
                {wa ? (
                  <a className="btn btn--plein" href={wa} target="_blank" rel="noopener noreferrer"><IconWhatsApp /> {c18.envoyerWa}</a>
                ) : (
                  <>
                    <button type="button" className="btn btn--plein" onClick={copier}>{copie ? c18.copie : c18.copier}</button>
                    <a className="btn btn--contour" href={lienInstagramDM} target="_blank" rel="noopener noreferrer"><IconInstagram /> {c18.ouvrirIg}</a>
                  </>
                )}
              </div>
              <pre className="envoi__apercu" tabIndex={0} dir="ltr">{message}</pre>
              {c.paiement === "bit" && <p className="note">{site.bitNumero ? c18.bitAvec(site.bitNumero, total) : c18.bitSans}</p>}
              <button type="button" className="lien" onClick={() => { vider(); setTermine(true); }}>{c18.envoyee}</button>
            </div>
          )}
        </form>
      </div>
    </>
  );
}

function Champ({ id, label, erreur, children }: { id: string; label: string; erreur?: string; children: React.ReactNode }) {
  return (
    <div className="champ">
      <label htmlFor={`champ-${id}`}>{label}</label>
      {children}
      {erreur && <p className="champ__err" id={`err-${id}`}>{erreur}</p>}
    </div>
  );
}
