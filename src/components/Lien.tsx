"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useLang } from "@/i18n/LangProvider";

/** Lien interne qui garde la langue courante : <Lien href="/commande/"> → /fr/commande/ */
export default function Lien({ href, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const { lang } = useLang();
  const h = href.startsWith("/#") ? `/${lang}/${href.slice(1)}` : `/${lang}${href}`;
  return <Link href={h} {...rest} />;
}
