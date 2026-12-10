// Réglages du site — à compléter par Talior.
export const site = {
  nom: "L'atelier de Talior",
  instagram: "latelierdetalior",
  // Numéro WhatsApp au format international, sans + ni espaces (ex : "972501234567").
  // Laisser vide tant qu'il n'est pas renseigné : les boutons proposeront alors Instagram.
  whatsapp: "972559807300",
  // Livraison : en main propre, commandes regroupées par secteur.
  livraisonZones: "Tel Aviv, Netanya et environs",
  livraisonPrix: 50, // ₪ en plus du prix du collier
  // Villes où le tarif est connu. Toute autre ville : tarif confirmé par Talior.
  villesTarifees: ["Tel Aviv", "Netanya"],
  // Paiement par Bit : numéro Bit de Talior (ex : "0501234567"). Vide = elle l'envoie après la commande.
  bitNumero: "0559807300",
  livraison:
    "Remise en main propre. Je regroupe les commandes par secteur et je passe vous les remettre. Tel Aviv, Netanya et environs : 50 ₪ en plus. Ailleurs, selon la commande : écrivez-moi.",
};

export function lienWhatsApp(message: string): string | null {
  if (!site.whatsapp) return null;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const lienInstagramDM = `https://ig.me/m/${site.instagram}`;
export const lienInstagram = `https://www.instagram.com/${site.instagram}/`;
