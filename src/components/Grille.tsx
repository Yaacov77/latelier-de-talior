"use client";

import ProductCard from "@/components/ProductCard";
import { useCatalogue } from "@/lib/catalogue";

export default function Grille() {
  const produits = useCatalogue();
  return (
    <div className="grille">
      {produits.map((p, i) => (
        <ProductCard key={p.slug} produit={p} priority={i < 2} />
      ))}
    </div>
  );
}
