export type Statut = "a_confirmer" | "a_faire" | "prete" | "remise" | "payee" | "annulee";

export const STATUTS: { id: Statut; label: string }[] = [
  { id: "a_confirmer", label: "À confirmer" },
  { id: "a_faire", label: "À faire" },
  { id: "prete", label: "Prête" },
  { id: "remise", label: "Remise" },
  { id: "payee", label: "Payée" },
  { id: "annulee", label: "Annulée" },
];
export const libelleStatut = (s: Statut) => STATUTS.find((x) => x.id === s)!.label;

export type ProduitDB = {
  id: string; slug: string; nom: string; hebreu: string; sens: string; description: string;
  pendentif: string; perles: string; photo_url: string | null; prix: number; cout: number;
  disponible: boolean; ordre: number; instagram: string | null;
  traductions: Record<string, { sens?: string; description?: string; pendentif?: string; perles?: string }> | null;
};

export type LigneDB = { id: string; commande_id: string; produit_id: string | null; nom_produit: string; qte: number; prix_vendu: number; cout: number };

export type CommandeDB = {
  id: string; created_at: string; nom: string; telephone: string; ville: string; adresse: string; remarque: string;
  cadeau: boolean; paiement: "bit" | "especes"; statut: Statut; frais_livraison: number | null; total: number;
  paye_le: string | null; modifiee_le: string | null; source: string; notes_internes: string; remise: number; code_promo: string | null; langue: string;
  lignes_commande: LigneDB[];
};

export type MatiereDB = { id: string; nom: string; categorie: string; qte: number; seuil: number; unite: string; fournisseur: string };
export type DepenseDB = { id: string; date: string; libelle: string; montant: number; categorie: string };
export type CodeDB = { code: string; pourcent: number; actif: boolean; fin: string | null };

export const CATEGORIES_STOCK = [
  { id: "perles", label: "Perles" },
  { id: "pendentif", label: "Pendentifs" },
  { id: "fermoir", label: "Fermoirs" },
  { id: "fil", label: "Fil" },
  { id: "emballage", label: "Emballages" },
  { id: "autre", label: "Autre" },
];
export const CATEGORIES_DEPENSE = [
  { id: "matiere", label: "Matériel" },
  { id: "emballage", label: "Emballage" },
  { id: "transport", label: "Transport" },
  { id: "pub", label: "Publicité" },
  { id: "autre", label: "Autre" },
];

export const SOURCES = [
  { id: "site", label: "Site" },
  { id: "instagram", label: "Instagram" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "main", label: "En main propre" },
];

export const lienTel = (t: string) => {
  const n = t.replace(/\D/g, "");
  return n.startsWith("0") ? `972${n.slice(1)}` : n;
};
export const cleTel = (t: string) => {
  const n = t.replace(/\D/g, "");
  return n.startsWith("972") ? `0${n.slice(3)}` : n;
};

// ───── calculs d'une commande ─────
export const sousTotal = (c: CommandeDB) => c.lignes_commande.reduce((t, l) => t + l.prix_vendu * l.qte, 0);
export const coutFabrication = (c: CommandeDB) => c.lignes_commande.reduce((t, l) => t + l.cout * l.qte, 0);
/** Marge sur les colliers : ventes − remise − coût de fabrication. La livraison est comptée à part. */
export const margeCommande = (c: CommandeDB) => sousTotal(c) - c.remise - coutFabrication(c);
export const nbColliers = (c: CommandeDB) => c.lignes_commande.reduce((t, l) => t + l.qte, 0);

export const dateHeure = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const dateCourte = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
export const jourDe = (iso: string) => iso.slice(0, 10);
export const moisDe = (iso: string) => iso.slice(0, 7);
export const aujourdhuiISO = () => new Date().toISOString().slice(0, 10);
