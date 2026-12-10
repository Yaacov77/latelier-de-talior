"use client";

import { createContext, useContext } from "react";
import { getDict, type Dict, type Lang } from "./index";

const Ctx = createContext<{ lang: Lang; t: Dict } | null>(null);

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={{ lang, t: getDict(lang) }}>{children}</Ctx.Provider>;
}

export function useLang() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useLang hors LangProvider");
  return c;
}
