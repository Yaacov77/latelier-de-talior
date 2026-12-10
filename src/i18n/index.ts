import { en } from "./en";
import { fr, type Dict } from "./fr";
import { he } from "./he";

export const LANGUES = ["fr", "en", "he"] as const;
export type Lang = (typeof LANGUES)[number];
export const LANGUE_DEFAUT: Lang = "fr";

const dicts: Record<Lang, Dict> = { fr, en, he };
export const getDict = (l: string): Dict => dicts[(LANGUES as readonly string[]).includes(l) ? (l as Lang) : "fr"];
export const estLang = (l: string): l is Lang => (LANGUES as readonly string[]).includes(l);
export type { Dict };
