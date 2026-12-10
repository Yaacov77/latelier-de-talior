"use client";

import Image from "next/image";
import { chemin } from "@/lib/chemin";
import Link from "next/link";
import { useMemo, useState } from "react";
import { lienInstagramDM, lienWhatsApp, site } from "@/config/site";
import {
  fraisLivraison,
  lignesDepuis,
  messageCommande,
  sousTotal,
  telephoneValide,
  villeFinale,
  type Client,
} from "@/lib/commande";
import { QTE_MAX, usePanier } from "@/lib/panier";
import { useCatalogue } from "@/lib/catalogue";
import { IconInstagram, IconWhatsApp } from "./Icons";

const vide: Client = { nom: "", telephone: "", ville: "", autreVille: "", adresse: "", remarque: "", paiement: "bit", cadeau: false };
type Erreurs = Partial<Record<keyof Client, string>>;

export default function CommandeForm() {
  const { items, pret, changerQte, retirer, vider } = usePanier();
  const [c, setC] = useState<Client>(vide);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [message, setMessage] = useState<string | null>(null);
  const [copie, setCopie] = useState(false);
  const [termine, setTermine] = useState(false);

  const catalogue = useCatalogue();
  const lignes = useMemo(() => lignesDepuis(items, catalogue), [items, catalogue]);
  const [idCommande] = useState(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : ""));
  const [enregistre, setEnregistre] = useState<boolean | null>(null);
  const st = sousTotal(lignes);
  const frais = c.ville ? fraisLivraison(c.ville) : undefined;
  const maj = <K extends keyof Client>(k: K, v: Client[K]) => setC((x) => ({ ...x, [k]: v }));

  if (termine) {
    return (
      <div className="commande__fin">
        <p className="fiche__hebreu" lang="he" dir="rtl">תודה</p>
        <h2 className="section__titre">Merci !</h2>
        <p>Talior a bien reçu votre commande si votre message est parti. Elle vous répond pour confirmer la disponibilité, la livraison et le paiement.</p>
        <Link href="/#creations" className="btn btn--plein">Retour aux créations</Link>
      </div>
    );
  }

  if (!pret) return <p aria-live="polite">Chargement…</p>;

  if (lignes.length === 0) {
    return (
      <div className="commande__vide">
        <p>Votre commande est vide pour l&rsquo;instant.</p>
        <Link href="/#creations" className="btn btn--plein">Voir les créations</Link>
      </div>
    );
  }

  function valider(): boolean {
    const e: Erreurs = {};
    if (!c.nom.trim()) e.nom = "Indiquez votre nom.";
    if (!telephoneValide(c.telephone)) e.telephone = "Indiquez un numéro de téléphone valide.";
    if (!c.ville) e.ville = "Choisissez une ville.";
    if (c.ville === "Autre" && !c.autreVille.trim()) e.autreVille = "Indiquez votre ville.";
    if (!c.adresse.trim()) e.adresse = "Indiquez votre adresse.";
    setErreurs(e);
    if (Object.keys(e).length) {
      const premier = (["nom", "telephone", "ville", "autreVille", "adresse"] as const).find((k) => e[k]);
      if (premier) document.getElementById(`champ-${premier}`)?.focus();
    }
    return Object.keys(e).length === 0;
  }

  async function enregistrer() {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !idCommande) return;
    const { supabase } = await import("@/lib/supabase");
    if (!supabase) return;
    const { error } = await supabase.rpc("passer_commande", {
      p_id: idCommande,
      p_client: { nom: c.nom, telephone: c.telephone, ville: villeFinale(c), adresse: c.adresse, remarque: c.remarque, cadeau: c.cadeau, paiement: c.paiement },
      p_lignes: lignes.map((l) => ({ slug: l.produit.slug, qte: l.qte })),
    });
    setEnregistre(!error);
  }

  function envoyer(ev: React.FormEvent) {
    ev.preventDefault();
    if (valider()) {
      void enregistrer();
      setMessage(messageCommande(lignes, c));
      setTimeout(() => document.getElementById("envoi")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    }
  }

  async function copier() {
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message);
      setCopie(true);
    } catch {
      setCopie(false);
    }
  }

  const wa = message ? lienWhatsApp(message) : null;
  const total = frais == null ? null : st + frais;

  return (
    <>
    <p className="commande__intro">Chaque collier est fait à la demande : il est préparé après votre commande. Je vous confirme le délai dès réception de votre message. Paiement par Bit ou en espèces à la remise.</p>
    <div className="commande__grille">
      <div>
        <ul className="lignes">
          {lignes.map(({ produit: p, qte }) => (
            <li key={p.slug} className="ligne">
              <Link href={`/creations/${p.slug}`} className="ligne__photo">
                <Image src={chemin(p.photo)} alt="" fill sizes="80px" />
              </Link>
              <div className="ligne__infos">
                <Link href={`/creations/${p.slug}`} className="ligne__nom">{p.nom}</Link>
                <span className="ligne__prix">{p.prix} ₪</span>
                <div className="qte">
                  <button type="button" aria-label={`Une de moins : ${p.nom}`} onClick={() => changerQte(p.slug, qte - 1)}>−</button>
                  <span aria-live="polite" aria-label={`Quantité : ${qte}`}>{qte}</span>
                  <button type="button" aria-label={`Une de plus : ${p.nom}`} disabled={qte >= QTE_MAX} onClick={() => changerQte(p.slug, qte + 1)}>+</button>
                </div>
              </div>
              <div className="ligne__fin">
                <strong>{(p.prix ?? 0) * qte} ₪</strong>
                <button type="button" className="lien" onClick={() => retirer(p.slug)}>Retirer</button>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/#creations" className="retour">&larr; Ajouter d&rsquo;autres créations</Link>
      </div>

      <form className="formulaire" onSubmit={envoyer} noValidate>
        <h2 className="formulaire__titre">Vos coordonnées</h2>

        <Champ id="nom" label="Nom et prénom" erreur={erreurs.nom}>
          <input id="champ-nom" value={c.nom} onChange={(e) => maj("nom", e.target.value)} autoComplete="name" required aria-invalid={!!erreurs.nom} aria-describedby={erreurs.nom ? "err-nom" : undefined} />
        </Champ>
        <Champ id="telephone" label="Téléphone" erreur={erreurs.telephone}>
          <input id="champ-telephone" type="tel" inputMode="tel" value={c.telephone} onChange={(e) => maj("telephone", e.target.value)} autoComplete="tel" required aria-invalid={!!erreurs.telephone} aria-describedby={erreurs.telephone ? "err-telephone" : undefined} />
        </Champ>
        <Champ id="ville" label="Ville de livraison" erreur={erreurs.ville}>
          <select id="champ-ville" value={c.ville} onChange={(e) => maj("ville", e.target.value)} required aria-invalid={!!erreurs.ville} aria-describedby={erreurs.ville ? "err-ville" : undefined}>
            <option value="">Choisir…</option>
            {site.villesTarifees.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
            <option value="Autre">Autre ville</option>
          </select>
        </Champ>
        {c.ville === "Autre" && (
          <Champ id="autreVille" label="Votre ville" erreur={erreurs.autreVille}>
            <input id="champ-autreVille" value={c.autreVille} onChange={(e) => maj("autreVille", e.target.value)} autoComplete="address-level2" aria-invalid={!!erreurs.autreVille} aria-describedby={erreurs.autreVille ? "err-autreVille" : undefined} />
          </Champ>
        )}
        <Champ id="adresse" label="Adresse" erreur={erreurs.adresse}>
          <input id="champ-adresse" value={c.adresse} onChange={(e) => maj("adresse", e.target.value)} autoComplete="street-address" required aria-invalid={!!erreurs.adresse} aria-describedby={erreurs.adresse ? "err-adresse" : undefined} />
        </Champ>
        <label className="case">
          <input type="checkbox" checked={c.cadeau} onChange={(e) => maj("cadeau", e.target.checked)} /> C&rsquo;est un cadeau
        </label>
        <Champ id="remarque" label="Remarque (facultatif)">
          <textarea id="champ-remarque" rows={3} value={c.remarque} onChange={(e) => maj("remarque", e.target.value)} />
        </Champ>

        <fieldset className="paiement">
          <legend>Paiement</legend>
          <label><input type="radio" name="paiement" checked={c.paiement === "bit"} onChange={() => maj("paiement", "bit")} /> Bit, une fois votre commande confirmée</label>
          <label><input type="radio" name="paiement" checked={c.paiement === "especes"} onChange={() => maj("paiement", "especes")} /> Espèces à la remise</label>
        </fieldset>

        <dl className="totaux">
          <div><dt>Sous-total</dt><dd>{st} ₪</dd></div>
          <div>
            <dt>Livraison</dt>
            <dd>{frais === undefined ? "selon la ville" : frais == null ? "à confirmer" : `${frais} ₪`}</dd>
          </div>
          <div className="totaux__total">
            <dt>Total</dt>
            <dd>{total != null ? `${total} ₪` : `${st} ₪ + livraison`}</dd>
          </div>
        </dl>
        {frais === null && <p className="note">Hors Tel Aviv et Netanya, Talior confirme le tarif de livraison selon votre commande.</p>}

        <button type="submit" className="btn btn--plein btn--large">Préparer ma commande</button>

        {message && (
          <div className="envoi" id="envoi" role="region" aria-label="Envoi de la commande">
            <h3>Dernière étape : envoyez-la à Talior</h3>
            <p>Votre commande n&rsquo;est pas encore envoyée. Elle part avec votre message, et Talior vous confirme tout en retour.</p>
            <div className="order">
              {wa ? (
                <a className="btn btn--plein" href={wa} target="_blank" rel="noopener noreferrer"><IconWhatsApp /> Envoyer sur WhatsApp</a>
              ) : (
                <>
                  <button type="button" className="btn btn--plein" onClick={copier}>{copie ? "Message copié ✓" : "1. Copier ma commande"}</button>
                  <a className="btn btn--contour" href={lienInstagramDM} target="_blank" rel="noopener noreferrer"><IconInstagram /> 2. Ouvrir Instagram et coller</a>
                </>
              )}
            </div>
            <pre className="envoi__apercu" tabIndex={0}>{message}</pre>
            {c.paiement === "bit" && (
              <p className="note">
                {site.bitNumero
                  ? <>Paiement par Bit au <strong dir="ltr">{site.bitNumero}</strong>{total != null ? <> : <strong>{total} ₪</strong></> : null}, après confirmation de Talior.</>
                  : "Talior vous enverra les coordonnées Bit pour régler après confirmation."}
              </p>
            )}
            <button type="button" className="lien" onClick={() => { vider(); setTermine(true); }}>
              J&rsquo;ai envoyé ma commande
            </button>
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
