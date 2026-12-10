"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { lienInstagram, site } from "@/config/site";
import { chemin } from "@/lib/chemin";
import { LANGUES, getDict } from "@/i18n";
import { useLang } from "@/i18n/LangProvider";
import CartLink from "./CartLink";
import Lien from "./Lien";

export default function Header() {
  const { lang, t } = useLang();
  const pathname = usePathname() ?? `/${lang}/`;
  // /fr/creations/shalom/ → même page dans une autre langue.
  const reste = pathname.replace(/^\/(fr|en|he)(?=\/|$)/, "") || "/";
  const q = typeof window !== "undefined" ? window.location.search : "";

  return (
    <header className="header">
      <div className="header__in">
        <Lien href="/" className="marque" aria-label={`${site.nom}`}>
          <Image src={chemin("/logo.jpg")} alt="" width={44} height={44} className="marque__logo" priority />
          <span className="marque__nom">
            L&rsquo;atelier <span className="marque__script">de Talior</span>
          </span>
        </Lien>
        <nav className="nav" aria-label={t.nav.principale}>
          <Lien href="/#creations">{t.nav.creations}</Lien>
          <Lien href="/#commander">{t.nav.commander}</Lien>
          <a href={lienInstagram} target="_blank" rel="noopener noreferrer">{t.nav.instagram}</a>
          <CartLink />
          <div className="langues" role="group" aria-label={t.nav.langue}>
            {LANGUES.map((l) => (
              <Link key={l} href={`/${l}${reste}${q}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined} aria-label={getDict(l).nomLangue}>
                {getDict(l).court}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
