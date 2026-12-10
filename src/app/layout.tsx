import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost, Pinyon_Script, Frank_Ruhl_Libre } from "next/font/google";
import Header from "@/components/Header";
import { chemin } from "@/lib/chemin";
import Footer from "@/components/Footer";
import { PanierProvider } from "@/lib/panier";
import { CatalogueProvider } from "@/lib/catalogue";
import "./globals.css";

const titres = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-titres",
  display: "swap",
});
const texte = Jost({ subsets: ["latin"], variable: "--font-texte", display: "swap" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });
const hebreu = Frank_Ruhl_Libre({
  subsets: ["hebrew"],
  weight: ["400", "500", "700"],
  variable: "--font-hebreu",
  display: "swap",
});

const urlSite =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(urlSite),
  openGraph: { siteName: "L'atelier de Talior", locale: "fr_FR", type: "website", images: ["/bijoux/shalom.webp"] },
  title: { default: "L'atelier de Talior — colliers remplis de sens", template: "%s — L'atelier de Talior" },
  description:
    "Colliers et bijoux remplis de sens. Chaque modèle porte un mot en hébreu : Haï, Ahava, Shalom, Mazal… Commande par WhatsApp ou Instagram.",
  icons: { icon: chemin("/logo.jpg") },
};

export const viewport: Viewport = {
  themeColor: "#F5EFE6",
  colorScheme: "light",
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${titres.variable} ${texte.variable} ${script.variable} ${hebreu.variable}`}>
      <body>
        <a className="skip" href="#contenu">Aller au contenu</a>
        <CatalogueProvider>
          <PanierProvider>
            <Header />
            <main id="contenu">{children}</main>
            <Footer />
          </PanierProvider>
        </CatalogueProvider>
      </body>
    </html>
  );
}
