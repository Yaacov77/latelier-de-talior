// Catalogue — repris des publications Instagram de @latelierdetalior.
// Plus tard, ces données viendront de la base (espace de gestion).
// prix : en shekels. null = "Prix sur demande" tant que le prix n'est pas renseigné.

import { traductionsDepart, type Traductions } from "./traductions";

export type Produit = {
  slug: string;
  nom: string;
  hebreu: string; // le mot en hébreu
  sens: string; // ce que le mot veut dire
  description: string;
  pendentif: string;
  perles: string;
  photo: string;
  prix: number | null;
  disponible: boolean;
  instagram: string; // publication d'origine
  traductions?: Traductions; // en / he (facultatif)
};

export const produits: Produit[] = [
  {
    slug: "sweet-hai",
    nom: "Sweet Haï",
    hebreu: "חי",
    sens: "la vie",
    description:
      "Des perles aux tons doux, violet, rose et bleu ciel, autour du Haï. Un collier tendre, à offrir ou à s'offrir.",
    pendentif: "Haï argenté",
    perles: "Pierres pastel multicolores",
    photo: "/bijoux/sweet-hai.webp",
    prix: 100,
    disponible: true,
    instagram: "https://www.instagram.com/latelierdetalior/p/Dgc0XRFoqdD/",
  },
  {
    slug: "chaya",
    nom: "Chaya",
    hebreu: "חיה",
    sens: "vivante",
    description:
      "Un dégradé de perles rose et lilas, du plus clair au plus profond, qui tombe sur un Haï blanc.",
    pendentif: "Haï blanc",
    perles: "Perles rose et lilas en dégradé",
    photo: "/bijoux/chaya.webp",
    prix: 100,
    disponible: true,
    instagram: "https://www.instagram.com/latelierdetalior/p/Df2c66Tx-sA/",
  },
  {
    slug: "liora",
    nom: "Liora",
    hebreu: "ליאורה",
    sens: "ma lumière",
    description:
      "Un rang de perles nacrées et un Haï doré. Le plus classique de l'atelier, pour tous les jours comme pour les grandes occasions.",
    pendentif: "Haï doré",
    perles: "Perles nacrées",
    photo: "/bijoux/liora.webp",
    prix: 100,
    disponible: true,
    instagram: "https://www.instagram.com/latelierdetalior/p/DfxmOyTNGGm/",
  },
  {
    slug: "shalom",
    nom: "Shalom",
    hebreu: "שלום",
    sens: "la paix",
    description:
      "Des pierres aux couleurs de la terre et des fleurs, rose, vert d'eau, bleu et lilas, avec un Haï argenté.",
    pendentif: "Haï argenté",
    perles: "Pierres naturelles multicolores",
    photo: "/bijoux/shalom.webp",
    prix: 100,
    disponible: true,
    instagram: "https://www.instagram.com/latelierdetalior/p/DfxlR8ZxeQs/",
  },
  {
    slug: "midnight-hai",
    nom: "Midnight Haï",
    hebreu: "חי",
    sens: "la vie, la nuit",
    description:
      "De fines perles facettées aux reflets sombres, bronze, bleu nuit et vert, qui font ressortir un Haï doré.",
    pendentif: "Haï doré",
    perles: "Perles facettées aux tons profonds",
    photo: "/bijoux/midnight-hai.webp",
    prix: 100,
    disponible: true,
    instagram: "https://www.instagram.com/latelierdetalior/p/Dfxk4cixbWC/",
  },
  {
    slug: "haktiva",
    nom: "Haktiva",
    hebreu: "התקווה",
    sens: "l'espoir",
    description:
      "Un rang de perles nacrées et la carte d'Israël dorée, gravée d'une étoile de David. Un collier pour porter l'espoir près du cœur.",
    pendentif: "Carte d'Israël dorée",
    perles: "Perles nacrées",
    photo: "/bijoux/haktiva.webp",
    prix: 100,
    disponible: true,
    instagram: "https://www.instagram.com/latelierdetalior/p/DfxkO3Xx3Mb/",
  },
  {
    slug: "or",
    nom: "Or",
    hebreu: "אור",
    sens: "la lumière",
    description:
      "Des perles turquoise et bleu lagon, lumineuses comme la mer en été, avec un Haï doré.",
    pendentif: "Haï doré",
    perles: "Perles turquoise",
    photo: "/bijoux/or.webp",
    prix: 100,
    disponible: true,
    instagram: "https://www.instagram.com/latelierdetalior/p/DfxjrmPx_Ts/",
  },
  {
    slug: "ahava",
    nom: "Ahava",
    hebreu: "אהבה",
    sens: "l'amour",
    description:
      "De petites perles vives, rose, vert et violet, et la carte d'Israël argentée avec son étoile de David.",
    pendentif: "Carte d'Israël argentée",
    perles: "Petites perles multicolores",
    photo: "/bijoux/ahava.webp",
    prix: 100,
    disponible: true,
    instagram: "https://www.instagram.com/latelierdetalior/p/DfxjgAaxCnR/",
  },
  {
    slug: "keshet",
    nom: "Keshet",
    hebreu: "קשת",
    sens: "l'arc-en-ciel",
    description:
      "Toutes les couleurs de l'arc-en-ciel en perles translucides, et un Haï argenté au centre. Le plus joyeux de l'atelier.",
    pendentif: "Haï argenté",
    perles: "Perles translucides arc-en-ciel",
    photo: "/bijoux/keshet.webp",
    prix: 100,
    disponible: true,
    instagram: "https://www.instagram.com/latelierdetalior/p/Dfxi-AzxHf3/",
  },
  {
    slug: "mazal",
    nom: "Mazal",
    hebreu: "מזל",
    sens: "la chance",
    description:
      "Un fil de perles de rocaille colorées et un petit poisson doré, symbole de chance et de protection.",
    pendentif: "Poisson doré",
    perles: "Perles de rocaille multicolores",
    photo: "/bijoux/mazal.webp",
    prix: 100,
    disponible: true,
    instagram: "https://www.instagram.com/latelierdetalior/p/DfxiuKmR27p/",
  },
];

/** Version du produit dans la langue demandée (le français est la langue d'origine). */
export function localise(p: Produit, lang: string): Produit {
  if (lang !== "en" && lang !== "he") return p;
  const t = p.traductions?.[lang] ?? traductionsDepart[p.slug]?.[lang] ?? {};
  return {
    ...p,
    sens: t.sens?.trim() || p.sens,
    description: t.description?.trim() || p.description,
    pendentif: t.pendentif?.trim() || p.pendentif,
    perles: t.perles?.trim() || p.perles,
  };
}

export function trouverProduit(slug: string) {
  return produits.find((p) => p.slug === slug);
}

export function afficherPrix(p: Produit, surDemande = "Prix sur demande") {
  return p.prix == null ? surDemande : `${p.prix} ₪`;
}

/** Modèles du code = pages pré-générées. Les autres (ajoutés depuis le téléphone) passent par /creation/?s=. */
export function lienProduit(slug: string) {
  return produits.some((p) => p.slug === slug) ? `/creations/${slug}/` : `/creation/?s=${encodeURIComponent(slug)}`;
}
