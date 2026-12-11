import { lienTel, type CommandeDB } from "./types";

export type ModeleMessage = "confirmer" | "indisponible" | "modifiee" | "prete";

export const MODELES: { id: ModeleMessage; label: string }[] = [
  { id: "confirmer", label: "Confirmer la commande" },
  { id: "indisponible", label: "Article indisponible : proposer un autre" },
  { id: "modifiee", label: "Commande modifiée" },
  { id: "prete", label: "Collier prêt" },
];

const articles = (c: CommandeDB) => c.lignes_commande.map((l) => `${l.qte} × ${l.nom_produit}`).join(", ");
const prenom = (c: CommandeDB) => c.nom.trim().split(/\s+/)[0] ?? c.nom;
const paiement = (c: CommandeDB, l: string) =>
  c.paiement === "bit" ? (l === "he" ? "ביט" : "Bit") : l === "he" ? "מזומן" : l === "en" ? "cash" : "espèces";

/** Texte du message à la cliente, dans sa langue (fr par défaut). */
export function texteMessage(m: ModeleMessage, c: CommandeDB): string {
  const l = c.langue === "he" || c.langue === "en" ? c.langue : "fr";
  const n = prenom(c);
  const a = articles(c);
  const T: Record<string, Record<ModeleMessage, string>> = {
    fr: {
      confirmer: `Bonjour ${n}, c'est Talior ! Votre commande est confirmée : ${a}. Total : ${c.total} ₪${c.frais_livraison == null ? " + livraison (je vous donne le tarif)" : ""}. Délai : jusqu'à une semaine. Paiement par ${paiement(c, l)} à la remise. Merci !`,
      indisponible: `Bonjour ${n}, c'est Talior. Un collier de votre commande n'est pas disponible pour le moment (il me manque une matière). Je peux vous proposer un autre modèle, ou un délai un peu plus long. Qu'en pensez-vous ?`,
      modifiee: `Bonjour ${n}, c'est Talior. Votre commande a été modifiée : ${a}. Total : ${c.total} ₪${c.frais_livraison == null ? " + livraison" : ""}. Dites-moi si cela vous convient.`,
      prete: `Bonjour ${n}, c'est Talior. Votre collier est prêt ! Quand puis-je vous le remettre ?`,
    },
    en: {
      confirmer: `Hello ${n}, it's Talior! Your order is confirmed: ${a}. Total: ${c.total} ₪${c.frais_livraison == null ? " + delivery (I'll tell you the price)" : ""}. Timing: up to a week. Payment by ${paiement(c, l)} on delivery. Thank you!`,
      indisponible: `Hello ${n}, it's Talior. One necklace in your order is not available right now (I'm missing a material). I can suggest another design, or a slightly longer wait. What do you think?`,
      modifiee: `Hello ${n}, it's Talior. Your order has been changed: ${a}. Total: ${c.total} ₪${c.frais_livraison == null ? " + delivery" : ""}. Let me know if that works for you.`,
      prete: `Hello ${n}, it's Talior. Your necklace is ready! When can I hand it to you?`,
    },
    he: {
      confirmer: `היי ${n}, כאן Talior! ההזמנה שלך אושרה: ${a}. סה״כ: ${c.total} ₪${c.frais_livraison == null ? " + משלוח (אעדכן אותך במחיר)" : ""}. זמן הכנה: עד שבוע. תשלום ב${paiement(c, l)} בעת המסירה. תודה!`,
      indisponible: `היי ${n}, כאן Talior. אחת השרשראות בהזמנה שלך לא זמינה כרגע (חסר לי חומר). אפשר להציע לך דגם אחר, או להמתין קצת יותר. מה את אומרת?`,
      modifiee: `היי ${n}, כאן Talior. ההזמנה שלך עודכנה: ${a}. סה״כ: ${c.total} ₪${c.frais_livraison == null ? " + משלוח" : ""}. תגידי לי אם זה מתאים לך.`,
      prete: `היי ${n}, כאן Talior. השרשרת שלך מוכנה! מתי נוח לך שאגיע למסור אותה?`,
    },
  };
  return T[l][m];
}

export const lienMessage = (m: ModeleMessage, c: CommandeDB) =>
  `https://wa.me/${lienTel(c.telephone)}?text=${encodeURIComponent(texteMessage(m, c))}`;
