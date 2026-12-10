import Image from "next/image";
import { chemin } from "@/lib/chemin";
import Link from "next/link";
import { afficherPrix, lienProduit, type Produit } from "@/data/produits";

export default function ProductCard({ produit, priority = false }: { produit: Produit; priority?: boolean }) {
  return (
    <Link href={lienProduit(produit.slug)} className="carte">
      <span className="carte__photo">
        <Image
          src={chemin(produit.photo)}
          alt={`Collier ${produit.nom} : perles ${produit.perles.toLowerCase()}, pendentif ${produit.pendentif.toLowerCase()}`}
          fill
          sizes="(min-width: 900px) 30vw, 50vw"
          priority={priority}
        />
      </span>
      <span className="carte__texte">
        <span className="carte__hebreu" lang="he" dir="rtl">{produit.hebreu}</span>
        <span className="carte__nom">{produit.nom}</span>
        <span className="carte__sens">{produit.sens}</span>
        <span className="carte__prix">{afficherPrix(produit)}</span>
      </span>
    </Link>
  );
}
