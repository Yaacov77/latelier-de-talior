"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { CodeDB, CommandeDB, DepenseDB, MatiereDB, ProduitDB } from "./types";

type Table = "commandes" | "produits" | "matieres" | "depenses" | "codes";
type Ctx = {
  commandes: CommandeDB[]; produits: ProduitDB[]; matieres: MatiereDB[]; depenses: DepenseDB[]; codes: CodeDB[];
  pret: boolean; erreur: string;
  recharger: (...t: Table[]) => Promise<void>;
};
const C = createContext<Ctx | null>(null);

export function AdminDataProvider({ children }: { children: React.ReactNode }) {
  const [commandes, setCommandes] = useState<CommandeDB[]>([]);
  const [produits, setProduits] = useState<ProduitDB[]>([]);
  const [matieres, setMatieres] = useState<MatiereDB[]>([]);
  const [depenses, setDepenses] = useState<DepenseDB[]>([]);
  const [codes, setCodes] = useState<CodeDB[]>([]);
  const [pret, setPret] = useState(false);
  const [erreur, setErreur] = useState("");

  const recharger = useCallback(async (...tables: Table[]) => {
    const sb = supabase!;
    const tout = tables.length ? tables : (["commandes", "produits", "matieres", "depenses", "codes"] as Table[]);
    const jobs = tout.map(async (t) => {
      if (t === "commandes") {
        const { data, error } = await sb.from("commandes").select("*, lignes_commande(*)").order("created_at", { ascending: false });
        if (error) throw error; setCommandes(data as CommandeDB[]);
      } else if (t === "produits") {
        const { data, error } = await sb.from("produits").select("*").order("ordre");
        if (error) throw error; setProduits(data as ProduitDB[]);
      } else if (t === "matieres") {
        const { data, error } = await sb.from("matieres").select("*").order("nom");
        if (error) throw error; setMatieres(data as MatiereDB[]);
      } else if (t === "depenses") {
        const { data, error } = await sb.from("depenses").select("*").order("date", { ascending: false });
        if (error) throw error; setDepenses(data as DepenseDB[]);
      } else {
        const { data, error } = await sb.from("codes_promo").select("*").order("code");
        if (error) throw error; setCodes(data as CodeDB[]);
      }
    });
    try {
      await Promise.all(jobs);
      setErreur("");
    } catch {
      setErreur("Impossible de charger les données. Vérifiez la connexion, puis rechargez.");
    }
    setPret(true);
  }, []);

  useEffect(() => { void recharger(); }, [recharger]);

  // Rafraîchit en revenant sur l'application (téléphone sorti de veille).
  useEffect(() => {
    const f = () => { if (document.visibilityState === "visible") void recharger("commandes"); };
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, [recharger]);

  const v = useMemo(() => ({ commandes, produits, matieres, depenses, codes, pret, erreur, recharger }), [commandes, produits, matieres, depenses, codes, pret, erreur, recharger]);
  return <C.Provider value={v}>{children}</C.Provider>;
}

export function useAdmin() {
  const c = useContext(C);
  if (!c) throw new Error("useAdmin hors AdminDataProvider");
  return c;
}
