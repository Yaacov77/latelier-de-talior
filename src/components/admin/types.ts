export type Statut = "a_faire" | "prete" | "remise" | "payee" | "annulee";

export const STATUTS: { id: Statut; label: string }[] = [
  { id: "a_faire", label: "À faire" },
  { id: "prete", label: "Prête" },
  { id: "remise", label: "Remise" },
  { id: "payee", label: "Payée" },
  { id: "annulee", label: "Annulée" },
];

export type ProduitDB = {
  id: string; slug: string; nom: string; hebreu: string; sens: string; description: string;
  pendentif: string; perles: string; photo_url: string | null; prix: number; cout: number;
  disponible: boolean; ordre: number; instagram: string | null;
};

export type LigneDB = { id: string; commande_id: string; produit_id: string | null; nom_produit: string; qte: number; prix_vendu: number; cout: number };

export type CommandeDB = {
  id: string; created_at: string; nom: string; telephone: string; ville: string; adresse: string; remarque: string;
  cadeau: boolean; paiement: "bit" | "especes"; statut: Statut; frais_livraison: number | null; total: number;
  lignes_commande: LigneDB[];
};

export const lienTel = (t: string) => {
  const n = t.replace(/\D/g, "");
  return n.startsWith("0") ? `972${n.slice(1)}` : n;
};
