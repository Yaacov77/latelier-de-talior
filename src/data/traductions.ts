// Traductions des 10 modèles de départ. Pour un modèle ajouté depuis l'espace de gestion,
// elles se saisissent dans la fiche produit (section « Traductions »).
export type Trad = { sens?: string; description?: string; pendentif?: string; perles?: string };
export type Traductions = Partial<Record<"en" | "he", Trad>>;

export const traductionsDepart: Record<string, Traductions> = {
  "sweet-hai": {
    en: { sens: "life", description: "Soft pastel beads in violet, pink and sky blue around the Chai. A tender necklace, to give or to treat yourself.", pendentif: "Silver Chai", perles: "Multicolor pastel stones" },
    he: { sens: "חיים", description: "חרוזים בגוני פסטל, סגול, ורוד ותכלת, סביב החי. שרשרת עדינה, למתנה או להתפנק.", pendentif: "חי מכסף", perles: "אבני פסטל צבעוניות" },
  },
  chaya: {
    en: { sens: "alive", description: "A gradient of pink and lilac beads, from the lightest to the deepest, falling onto a white Chai.", pendentif: "White Chai", perles: "Pink and lilac gradient beads" },
    he: { sens: "חיה", description: "מעבר צבעים של חרוזים בוורוד ולילך, מהבהיר ועד העמוק, שנופל על חי לבן.", pendentif: "חי לבן", perles: "חרוזים ורוד ולילך בהדרגה" },
  },
  liora: {
    en: { sens: "my light", description: "A strand of pearly beads and a golden Chai. The most classic of the atelier, for every day and for big occasions.", pendentif: "Golden Chai", perles: "Pearly beads" },
    he: { sens: "האור שלי", description: "שורה של חרוזי פנינה וחי זהוב. הקלאסית ביותר בסטודיו, ליום יום ולאירועים גדולים.", pendentif: "חי זהוב", perles: "חרוזי פנינה" },
  },
  shalom: {
    en: { sens: "peace", description: "Stones in the colors of earth and flowers, pink, sea green, blue and lilac, with a silver Chai.", pendentif: "Silver Chai", perles: "Multicolor natural stones" },
    he: { sens: "שלום", description: "אבנים בצבעי האדמה והפרחים, ורוד, ירוק מים, כחול ולילך, עם חי מכסף.", pendentif: "חי מכסף", perles: "אבנים טבעיות צבעוניות" },
  },
  "midnight-hai": {
    en: { sens: "life, by night", description: "Fine faceted beads with dark reflections, bronze, midnight blue and green, that make a golden Chai stand out.", pendentif: "Golden Chai", perles: "Faceted beads in deep tones" },
    he: { sens: "חיים, בלילה", description: "חרוזים מלוטשים ועדינים בשיקופים כהים, ברונזה, כחול לילה וירוק, שמבליטים חי זהוב.", pendentif: "חי זהוב", perles: "חרוזים מלוטשים בגוונים עמוקים" },
  },
  haktiva: {
    en: { sens: "hope", description: "A strand of pearly beads and a golden map of Israel engraved with a Star of David. A necklace to keep hope close to the heart.", pendentif: "Golden map of Israel", perles: "Pearly beads" },
    he: { sens: "תקווה", description: "שורה של חרוזי פנינה ומפת ישראל זהובה, חרוטה במגן דוד. שרשרת שנושאת תקווה קרוב ללב.", pendentif: "מפת ישראל זהובה", perles: "חרוזי פנינה" },
  },
  or: {
    en: { sens: "light", description: "Turquoise and lagoon-blue beads, bright like the sea in summer, with a golden Chai.", pendentif: "Golden Chai", perles: "Turquoise beads" },
    he: { sens: "אור", description: "חרוזי טורקיז וכחול לגונה, זוהרים כמו הים בקיץ, עם חי זהוב.", pendentif: "חי זהוב", perles: "חרוזי טורקיז" },
  },
  ahava: {
    en: { sens: "love", description: "Small lively beads, pink, green and purple, and a silver map of Israel with its Star of David.", pendentif: "Silver map of Israel", perles: "Small multicolor beads" },
    he: { sens: "אהבה", description: "חרוזים קטנים וחיים, ורוד, ירוק וסגול, ומפת ישראל מכסף עם מגן דוד.", pendentif: "מפת ישראל מכסף", perles: "חרוזים קטנים צבעוניים" },
  },
  keshet: {
    en: { sens: "rainbow", description: "All the colors of the rainbow in translucent beads, and a silver Chai at the center. The most joyful of the atelier.", pendentif: "Silver Chai", perles: "Translucent rainbow beads" },
    he: { sens: "קשת", description: "כל צבעי הקשת בחרוזים שקופים למחצה, וחי מכסף במרכז. השמחה ביותר בסטודיו.", pendentif: "חי מכסף", perles: "חרוזי קשת שקופים למחצה" },
  },
  mazal: {
    en: { sens: "luck", description: "A string of colorful seed beads and a small golden fish, a symbol of luck and protection.", pendentif: "Golden fish", perles: "Multicolor seed beads" },
    he: { sens: "מזל", description: "חוט של חרוזי זרע צבעוניים ודג קטן מזהב, סמל למזל ולהגנה.", pendentif: "דג זהוב", perles: "חרוזי זרע צבעוניים" },
  },
};
