import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Frank_Ruhl_Libre, Heebo, Jost, Pinyon_Script } from "next/font/google";
import { notFound } from "next/navigation";
import BarreCommande from "@/components/BarreCommande";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { CatalogueProvider } from "@/lib/catalogue";
import { chemin } from "@/lib/chemin";
import { PanierProvider } from "@/lib/panier";
import { getDict, estLang, LANGUES } from "@/i18n";
import { LangProvider } from "@/i18n/LangProvider";
import "../globals.css";

const titres = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-titres", display: "swap" });
const texte = Jost({ subsets: ["latin"], variable: "--font-texte", display: "swap" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });
const hebreu = Frank_Ruhl_Libre({ subsets: ["hebrew"], weight: ["400", "500", "700"], variable: "--font-hebreu", display: "swap" });
const heebo = Heebo({ subsets: ["hebrew"], weight: ["300", "400", "500", "600"], variable: "--font-heebo", display: "swap" });

const urlSite =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const dynamicParams = false;
export function generateStaticParams() {
  return LANGUES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = getDict(lang);
  return {
    metadataBase: new URL(urlSite),
    title: { default: t.meta.titre, template: t.meta.modele },
    description: t.meta.description,
    icons: { icon: chemin("/logo.jpg") },
    alternates: { languages: Object.fromEntries(LANGUES.map((l) => [l, `/${l}/`])) },
    openGraph: { siteName: "L'atelier de Talior", locale: { fr: "fr_FR", en: "en_US", he: "he_IL" }[lang], type: "website", images: ["/bijoux/shalom.webp"] },
  };
}

export const viewport: Viewport = { themeColor: "#F5EFE6", colorScheme: "light", viewportFit: "cover", interactiveWidget: "resizes-content" };

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLang(lang)) notFound();
  const t = getDict(lang);
  return (
    <html lang={lang} dir={t.dir} className={`${titres.variable} ${texte.variable} ${script.variable} ${hebreu.variable} ${heebo.variable}`}>
      <body>
        <LangProvider lang={lang}>
          <a className="skip" href="#contenu">{t.skip}</a>
          <CatalogueProvider>
            <PanierProvider>
              <Header />
              <main id="contenu">{children}</main>
              <Footer />
              <BarreCommande />
            </PanierProvider>
          </CatalogueProvider>
        </LangProvider>
      </body>
    </html>
  );
}
