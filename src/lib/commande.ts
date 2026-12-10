import { site } from "@/config/site";
import type { Produit } from "@/data/produits";

export type Ligne = { produit: Produit; qte: number };

export function lignesDepuis(items: { slug: string; qte: number }[], produits: Produit[]): Ligne[] {
  return items.flatMap((i) => {
    const produit = produits.find((p) => p.slug === i.slug);
    return produit && produit.disponible ? [{ produit, qte: i.qte }] : [];
  });
}

export const sousTotal = (lignes: Ligne[]) =>
  lignes.reduce((t, l) => t + (l.produit.prix ?? 0) * l.qte, 0);

/** Frais de livraison : nombre, ou null si à confirmer. */
export function fraisLivraison(ville: string): number | null {
  return site.villesTarifees.includes(ville) ? site.livraisonPrix : null;
}

export type Client = {
  nom: string;
  telephone: string;
  ville: string; // une des villes tarifées, ou "Autre"
  autreVille: string;
  adresse: string;
  remarque: string;
  paiement: "bit" | "especes";
  cadeau: boolean;
  code: string;
};

export const villeFinale = (c: Client) => (c.ville === "Autre" ? c.autreVille.trim() : c.ville);

export function messageCommande(lignes: Ligne[], c: Client, pourcent = 0, langue = "fr"): string {
  const st = sousTotal(lignes);
  const remise = Math.round((st * pourcent) / 100);
  const frais = fraisLivraison(c.ville);
  const out: string[] = ["Bonjour ! Voici ma commande :", ""];
  for (const l of lignes) out.push(`• ${l.qte} × ${l.produit.nom} (${l.produit.hebreu}) — ${(l.produit.prix ?? 0) * l.qte} ₪`);
  out.push("", `Sous-total : ${st} ₪`);
  if (remise > 0) out.push(`Code promo ${c.code.trim().toUpperCase()} (−${pourcent} %) : −${remise} ₪`);
  out.push(frais == null ? "Livraison : à confirmer" : `Livraison (${c.ville}) : ${frais} ₪`);
  out.push(frais == null ? `Total : ${st - remise} ₪ + livraison` : `Total : ${st - remise + frais} ₪`);
  out.push("", `Paiement : ${c.paiement === "bit" ? "Bit" : "espèces à la remise"}`);
  out.push("", `Nom : ${c.nom.trim()}`, `Téléphone : ${c.telephone.trim()}`, `Ville : ${villeFinale(c)}`, `Adresse : ${c.adresse.trim()}`);
  if (c.cadeau) out.push("C'est un cadeau : oui");
  if (langue !== "fr") out.push(`Langue du site : ${langue === "he" ? "hébreu" : "anglais"}`);
  if (c.remarque.trim()) out.push(`Remarque : ${c.remarque.trim()}`);
  return out.join("\n");
}

export function telephoneValide(t: string) {
  const n = t.replace(/\D/g, "");
  return n.length >= 9 && n.length <= 13;
}
