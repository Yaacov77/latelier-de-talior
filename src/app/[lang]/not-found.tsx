"use client";

import Lien from "@/components/Lien";
import { useLang } from "@/i18n/LangProvider";

export default function NotFound() {
  const { t } = useLang();
  return (
    <section className="section introuvable">
      <p className="fiche__hebreu" lang="he" dir="rtl">חי</p>
      <h1 className="section__titre">{t.introuvable.titre}</h1>
      <p>{t.introuvable.texte}</p>
      <Lien href="/#creations" className="btn btn--plein">{t.fiche.voir}</Lien>
    </section>
  );
}
