"use client";

import { lienInstagramDM, lienWhatsApp } from "@/config/site";
import { useLang } from "@/i18n/LangProvider";
import { IconInstagram, IconWhatsApp } from "./Icons";

export default function OrderButtons({ message, secondaire = false }: { message: string; secondaire?: boolean }) {
  const { t } = useLang();
  const wa = lienWhatsApp(message);
  return (
    <div className="order">
      {wa && (
        <a className={secondaire ? "btn btn--contour" : "btn btn--plein"} href={wa} target="_blank" rel="noopener noreferrer">
          <IconWhatsApp /> {secondaire ? t.boutons.ecrireWa : t.boutons.cmdWa}
        </a>
      )}
      <a className={wa || secondaire ? "btn btn--contour" : "btn btn--plein"} href={lienInstagramDM} target="_blank" rel="noopener noreferrer">
        <IconInstagram /> {wa || secondaire ? t.boutons.ecrireIg : t.boutons.cmdIg}
      </a>
    </div>
  );
}
