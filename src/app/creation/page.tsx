"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import FicheProduit from "@/components/FicheProduit";

// Fiche des modèles ajoutés depuis l'espace de gestion : /creation/?s=nom-du-modele
function Contenu() {
  const slug = useSearchParams().get("s") ?? "";
  return <FicheProduit slug={slug} />;
}

export default function Page() {
  return (
    <Suspense fallback={<p className="section">Chargement…</p>}>
      <Contenu />
    </Suspense>
  );
}
