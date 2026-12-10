import Image from "next/image";
import { chemin } from "@/lib/chemin";
import Link from "next/link";
import { lienInstagram, site } from "@/config/site";
import CartLink from "./CartLink";

export default function Header() {
  return (
    <header className="header">
      <div className="header__in">
        <Link href="/" className="marque" aria-label={`${site.nom} — accueil`}>
          <Image src={chemin("/logo.jpg")} alt="" width={44} height={44} className="marque__logo" priority />
          <span className="marque__nom">
            L&rsquo;atelier <span className="marque__script">de Talior</span>
          </span>
        </Link>
        <nav className="nav" aria-label="Navigation principale">
          <Link href="/#creations">Créations</Link>
          <Link href="/#commander">Commander</Link>
          <a href={lienInstagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          <CartLink />
        </nav>
      </div>
    </header>
  );
}
