"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useAdmin } from "./AdminData";
import { chemin } from "@/lib/chemin";
import { supabase } from "@/lib/supabase";
import type { ProduitDB } from "./types";

const vide = (ordre: number): Omit<ProduitDB, "id"> & { id?: string } => ({
  slug: "", nom: "", hebreu: "", sens: "", description: "", pendentif: "", perles: "",
  photo_url: null, prix: 100, cout: 0, disponible: true, ordre, instagram: "", traductions: {},
});

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Réduit la photo du téléphone (souvent 4000 px) à 1440 px max avant l'envoi. */
async function reduire(fichier: File): Promise<Blob> {
  const bmp = await createImageBitmap(fichier);
  const k = Math.min(1, 1440 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * k);
  canvas.height = Math.round(bmp.height * k);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((ok, ko) => canvas.toBlob((b) => (b ? ok(b) : ko(new Error("photo"))), "image/jpeg", 0.85));
}

export default function Produits() {
  const { produits: liste, pret, erreur: erreurData, recharger } = useAdmin();
  const [edition, setEdition] = useState<(Omit<ProduitDB, "id"> & { id?: string }) | null>(null);
  const [erreur, setErreur] = useState("");

  async function basculer(p: ProduitDB) {
    const { error } = await supabase!.from("produits").update({ disponible: !p.disponible }).eq("id", p.id);
    if (error) setErreur("Le changement n'a pas été enregistré."); else { setErreur(""); await recharger("produits"); }
  }

  if (edition) {
    return (
      <Formulaire
        initial={edition}
        existants={liste.map((p) => p.slug)}
        fermer={(maj) => { setEdition(null); if (maj) void recharger("produits"); }}
      />
    );
  }

  return (
    <section>
      <h1 className="ad__titre">Produits</h1>
      <button type="button" className="btn btn--plein btn--large" onClick={() => setEdition(vide(liste.length + 1))}>+ Ajouter un collier</button>
      {(erreur || erreurData) && <p className="champ__err" role="alert">{erreur || erreurData}</p>}
      {!pret && <p>Chargement…</p>}
      {pret && liste.length === 0 && (
        <p className="ad__vide">Aucun produit en base. Lancez supabase/seed.sql pour reprendre les 10 modèles, ou ajoutez-en un.</p>
      )}
      <ul className="ad__liste">
        {liste.map((p) => (
          <li key={p.id} className="ad__produit">
            <div className="ad__miniature">
              {p.photo_url && <Image src={chemin(p.photo_url)} alt="" fill sizes="64px" />}
            </div>
            <button type="button" className="ad__produit__corps" onClick={() => setEdition(p)}>
              <strong>{p.nom}</strong>
              <span>{p.prix} ₪ · coût {p.cout} ₪</span>
            </button>
            <label className="ad__interrupteur">
              <input type="checkbox" checked={p.disponible} onChange={() => basculer(p)} />
              <span>{p.disponible ? "En vente" : "Masqué"}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Formulaire({ initial, existants, fermer }: {
  initial: Omit<ProduitDB, "id"> & { id?: string };
  existants: string[];
  fermer: (maj: boolean) => void;
}) {
  const [p, setP] = useState(initial);
  const [photo, setPhoto] = useState<File | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const [erreur, setErreur] = useState("");
  const [charge, setCharge] = useState(false);
  const maj = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => setP((x) => ({ ...x, [k]: v }));

  const majTrad = (l: "en" | "he", k: "sens" | "description" | "pendentif" | "perles", v: string) =>
    setP((x) => ({ ...x, traductions: { ...(x.traductions ?? {}), [l]: { ...(x.traductions?.[l] ?? {}), [k]: v } } }));

  useEffect(() => {
    if (!photo) return setApercu(null);
    const u = URL.createObjectURL(photo);
    setApercu(u);
    return () => URL.revokeObjectURL(u);
  }, [photo]);

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    if (!p.nom.trim()) return setErreur("Indiquez le nom du collier.");
    if (!photo && !p.photo_url) return setErreur("Ajoutez une photo.");
    setCharge(true);
    setErreur("");
    try {
      let slug = p.slug;
      if (!p.id) {
        const base = slugify(p.nom) || "collier";
        slug = base;
        for (let i = 2; existants.includes(slug); i++) slug = `${base}-${i}`;
      }
      let photo_url = p.photo_url;
      if (photo) {
        const blob = await reduire(photo);
        const chemin_ = `${slug}-${Date.now()}.jpg`;
        const up = await supabase!.storage.from("bijoux").upload(chemin_, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
        if (up.error) throw up.error;
        photo_url = supabase!.storage.from("bijoux").getPublicUrl(chemin_).data.publicUrl;
      }
      const ligne = {
        slug, nom: p.nom.trim(), hebreu: p.hebreu.trim(), sens: p.sens.trim(), description: p.description.trim(),
        pendentif: p.pendentif.trim(), perles: p.perles.trim(), photo_url, prix: Number(p.prix) || 0, cout: Number(p.cout) || 0,
        disponible: p.disponible, ordre: p.ordre, instagram: (p.instagram ?? "").trim() || null, traductions: p.traductions ?? {},
      };
      const { error } = p.id
        ? await supabase!.from("produits").update(ligne).eq("id", p.id)
        : await supabase!.from("produits").insert(ligne);
      if (error) throw error;
      fermer(true);
    } catch {
      setErreur("L'enregistrement a échoué. Vérifiez votre connexion et réessayez.");
      setCharge(false);
    }
  }

  async function supprimer() {
    if (!p.id || !window.confirm(`Supprimer « ${p.nom} » définitivement ? Les commandes déjà passées sont conservées.`)) return;
    setCharge(true);
    const { error } = await supabase!.from("produits").delete().eq("id", p.id);
    if (error) { setErreur("La suppression a échoué."); setCharge(false); } else fermer(true);
  }

  const photoAffichee = apercu ?? (p.photo_url ? chemin(p.photo_url) : null);

  return (
    <form className="ad__form" onSubmit={enregistrer}>
      <h1 className="ad__titre">{p.id ? p.nom || "Modifier" : "Nouveau collier"}</h1>

      <div className="ad__photo">
        {photoAffichee ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={photoAffichee} alt="Aperçu" /> : <span>Aucune photo</span>}
      </div>
      <label className="btn btn--contour btn--large ad__fichier">
        {photoAffichee ? "Changer la photo" : "Prendre ou choisir une photo"}
        <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} hidden />
      </label>

      <Ch id="nom" label="Nom"><input id="ad-nom" value={p.nom} onChange={(e) => maj("nom", e.target.value)} required /></Ch>
      <div className="ad__duo">
        <Ch id="hebreu" label="Mot en hébreu"><input id="ad-hebreu" dir="rtl" lang="he" value={p.hebreu} onChange={(e) => maj("hebreu", e.target.value)} /></Ch>
        <Ch id="sens" label="Ce que ça veut dire"><input id="ad-sens" value={p.sens} onChange={(e) => maj("sens", e.target.value)} placeholder="la paix" /></Ch>
      </div>
      <Ch id="description" label="Description"><textarea id="ad-description" rows={4} value={p.description} onChange={(e) => maj("description", e.target.value)} /></Ch>
      <Ch id="pendentif" label="Pendentif"><input id="ad-pendentif" value={p.pendentif} onChange={(e) => maj("pendentif", e.target.value)} /></Ch>
      <Ch id="perles" label="Perles"><input id="ad-perles" value={p.perles} onChange={(e) => maj("perles", e.target.value)} /></Ch>
      <div className="ad__duo">
        <Ch id="prix" label="Prix de vente (₪)"><input id="ad-prix" type="number" inputMode="numeric" min={0} value={p.prix} onChange={(e) => maj("prix", e.target.value as unknown as number)} /></Ch>
        <Ch id="cout" label="Coût de fabrication (₪)"><input id="ad-cout" type="number" inputMode="numeric" min={0} value={p.cout} onChange={(e) => maj("cout", e.target.value as unknown as number)} /></Ch>
      </div>
      <Ch id="instagram" label="Lien de la publication Instagram (facultatif)"><input id="ad-instagram" type="url" inputMode="url" value={p.instagram ?? ""} onChange={(e) => maj("instagram", e.target.value)} /></Ch>
      <details className="ad__trad">
        <summary>Traductions en anglais et en hébreu (facultatif)</summary>
        <p className="ad__petit">Si vous laissez vide, le site affiche le français. Le nom et le mot hébreu restent les mêmes.</p>
        {(["en", "he"] as const).map((l) => (
          <fieldset key={l} className="ad__trad__l">
            <legend>{l === "en" ? "Anglais" : "Hébreu"}</legend>
            {(["sens", "description", "pendentif", "perles"] as const).map((k) => (
              <label key={k} className="champ">
                <span>{{ sens: "Ce que ça veut dire", description: "Description", pendentif: "Pendentif", perles: "Perles" }[k]}</span>
                {k === "description"
                  ? <textarea rows={3} dir={l === "he" ? "rtl" : "ltr"} value={p.traductions?.[l]?.[k] ?? ""} onChange={(e) => majTrad(l, k, e.target.value)} />
                  : <input dir={l === "he" ? "rtl" : "ltr"} value={p.traductions?.[l]?.[k] ?? ""} onChange={(e) => majTrad(l, k, e.target.value)} />}
              </label>
            ))}
          </fieldset>
        ))}
      </details>
      <label className="case"><input type="checkbox" checked={p.disponible} onChange={(e) => maj("disponible", e.target.checked)} /> En vente sur le site</label>

      {erreur && <p className="champ__err" role="alert">{erreur}</p>}
      <div className="ad__barre">
        <button type="button" className="btn btn--contour" onClick={() => fermer(false)} disabled={charge}>Annuler</button>
        <button className="btn btn--plein" disabled={charge}>{charge ? "Enregistrement…" : "Enregistrer"}</button>
      </div>
      {p.id && <button type="button" className="ad__lien ad__danger" onClick={supprimer} disabled={charge}>Supprimer ce collier</button>}
    </form>
  );
}

function Ch({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="champ">
      <label htmlFor={`ad-${id}`}>{label}</label>
      {children}
    </div>
  );
}
