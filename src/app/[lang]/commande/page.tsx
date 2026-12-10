import type { Metadata } from "next";
import CommandeForm from "@/components/CommandeForm";
import { getDict, LANGUES } from "@/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const t = getDict((await params).lang);
  return { title: t.commande.titre, description: t.commande.metaDesc, robots: { index: false }, alternates: { languages: Object.fromEntries(LANGUES.map((l) => [l, `/${l}/commande/`])) } };
}

export default async function Commande({ params }: { params: Promise<{ lang: string }> }) {
  const t = getDict((await params).lang);
  return (
    <section className="section commande">
      <h1 className="section__titre">{t.commande.titre}</h1>
      <CommandeForm />
    </section>
  );
}
