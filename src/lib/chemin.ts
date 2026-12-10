// Préfixe les fichiers de /public avec le basePath (nécessaire sur GitHub Pages).
// Les adresses complètes (photos envoyées depuis le téléphone) restent telles quelles.
export const chemin = (p: string) => (/^https?:/.test(p) ? p : `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${p}`);
