// Préfixe les fichiers de /public avec le basePath (nécessaire sur GitHub Pages).
export const chemin = (p: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${p}`;
