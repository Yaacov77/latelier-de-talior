"use client";

import { useAdmin } from "./AdminData";

export default function Plus({ aller }: { aller: (onglet: string) => void }) {
  const { matieres, commandes } = useAdmin();
  const bas = matieres.filter((m) => m.qte <= m.seuil).length;
  const clientes = new Set(commandes.filter((c) => c.statut !== "annulee").map((c) => c.telephone.replace(/\D/g, "").slice(-9))).size;
  const items = [
    { id: "stock", titre: "Stock", detail: bas ? `${bas} à racheter` : "Perles, pendentifs, fournitures", alerte: bas > 0 },
    { id: "clientes", titre: "Clientes", detail: `${clientes} cliente${clientes > 1 ? "s" : ""}` },
    { id: "bilan", titre: "Bilan et dépenses", detail: "Chiffre d'affaires, bénéfice, dépenses" },
    { id: "codes", titre: "Codes promo", detail: "Créer une remise pour Instagram" },
  ];
  return (
    <section>
      <h1 className="ad__titre">Plus</h1>
      <ul className="ad__liste">
        {items.map((i) => (
          <li key={i.id}>
            <button type="button" className={`ad__menu${i.alerte ? " ad__menu--alerte" : ""}`} onClick={() => aller(i.id)}>
              <strong>{i.titre}</strong><small>{i.detail}</small><span aria-hidden="true">›</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="ad__petit">Astuce : sur le téléphone, ajoutez cette page à l&rsquo;écran d&rsquo;accueil pour l&rsquo;ouvrir comme une application.</p>
    </section>
  );
}
