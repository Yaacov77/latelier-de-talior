"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type Item = { slug: string; qte: number };
type Ctx = {
  items: Item[];
  pret: boolean;
  nombre: number;
  ajouter: (slug: string) => void;
  changerQte: (slug: string, qte: number) => void;
  retirer: (slug: string) => void;
  vider: () => void;
};

const CLE = "talior-panier";
const MAX = 10;
const PanierCtx = createContext<Ctx | null>(null);

export function PanierProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    try {
      const brut = JSON.parse(localStorage.getItem(CLE) ?? "[]");
      if (Array.isArray(brut)) {
        setItems(
          brut
            .filter((i) => i && typeof i.slug === "string" && Number.isInteger(i.qte) && i.qte > 0)
            .map((i) => ({ slug: i.slug, qte: Math.min(i.qte, MAX) })),
        );
      }
    } catch {}
    setPret(true);
  }, []);

  useEffect(() => {
    if (!pret) return;
    try {
      localStorage.setItem(CLE, JSON.stringify(items));
    } catch {}
  }, [items, pret]);

  // Garde plusieurs onglets synchronisés.
  useEffect(() => {
    const f = (e: StorageEvent) => {
      if (e.key !== CLE) return;
      try {
        setItems(JSON.parse(e.newValue ?? "[]"));
      } catch {}
    };
    window.addEventListener("storage", f);
    return () => window.removeEventListener("storage", f);
  }, []);

  const ajouter = useCallback((slug: string) => {
    setItems((cur) => {
      const ex = cur.find((i) => i.slug === slug);
      if (!ex) return [...cur, { slug, qte: 1 }];
      return cur.map((i) => (i.slug === slug ? { ...i, qte: Math.min(i.qte + 1, MAX) } : i));
    });
  }, []);
  const changerQte = useCallback((slug: string, qte: number) => {
    setItems((cur) =>
      qte <= 0 ? cur.filter((i) => i.slug !== slug) : cur.map((i) => (i.slug === slug ? { ...i, qte: Math.min(qte, MAX) } : i)),
    );
  }, []);
  const retirer = useCallback((slug: string) => setItems((cur) => cur.filter((i) => i.slug !== slug)), []);
  const vider = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, pret, nombre: items.reduce((n, i) => n + i.qte, 0), ajouter, changerQte, retirer, vider }),
    [items, pret, ajouter, changerQte, retirer, vider],
  );
  return <PanierCtx.Provider value={value}>{children}</PanierCtx.Provider>;
}

export function usePanier() {
  const c = useContext(PanierCtx);
  if (!c) throw new Error("usePanier doit être utilisé dans PanierProvider");
  return c;
}

export const QTE_MAX = MAX;
