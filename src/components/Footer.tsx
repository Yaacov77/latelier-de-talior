"use client";

import { lienInstagram, site } from "@/config/site";
import { useLang } from "@/i18n/LangProvider";
import { IconInstagram } from "./Icons";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="footer">
      <div className="footer__in">
        <p className="footer__nom">
          L&rsquo;atelier <span className="marque__script">de Talior</span>
        </p>
        <p className="footer__mots" lang="he" dir="rtl">חי · אהבה · שלום · מזל</p>
        <a className="footer__ig" href={lienInstagram} target="_blank" rel="noopener noreferrer">
          <IconInstagram size={18} /> @{site.instagram}
        </a>
        <p className="footer__petit">{t.livraison(t.zones, site.livraisonPrix)}</p>
      </div>
    </footer>
  );
}
