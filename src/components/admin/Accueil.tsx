"use client";

import { useAdmin } from "./AdminData";
import CarteCommande from "./CarteCommande";
import { aujourdhuiISO, margeCommande, moisDe, nbColliers, type CommandeDB } from "./types";

export default function Accueil({ aller }: { aller: (onglet: string, filtre?: string) => void }) {
  const { commandes, matieres, pret, erreur } = useAdmin();
  const actives = commandes.filter((c) => c.statut !== "annulee");
  const aConfirmer = commandes.filter((c) => c.statut === "a_confirmer");
  const aFaire = commandes.filter((c) => c.statut === "a_faire");
  const pretes = commandes.filter((c) => c.statut === "prete");
  const remises = commandes.filter((c) => c.statut === "remise");
  const colliersAFaire = aFaire.reduce((t, c) => t + nbColliers(c), 0);
  const aEncaisser = [...pretes, ...remises].reduce((t, c) => t + c.total, 0);
  const bas = matieres.filter((m) => m.qte <= m.seuil);

  const mois = aujourdhuiISO().slice(0, 7);
  const payeesMois = actives.filter((c) => c.statut === "payee" && moisDe(c.paye_le ?? c.created_at) === mois);
  const ca = payeesMois.reduce((t, c) => t + c.total, 0);
  const marge = payeesMois.reduce((t, c) => t + margeCommande(c) + (c.frais_livraison ?? 0), 0);

  const nouvelles: CommandeDB[] = [...aConfirmer, ...aFaire].slice(0, 3);

  if (!pret) return <p>Chargement…</p>;
  return (
    <section>
      <h1 className="ad__titre">Aujourd&rsquo;hui</h1>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}

      <div className="ad__taches">
        {aConfirmer.length > 0 && <Tache n={aConfirmer.length} unite={aConfirmer.length > 1 ? "commandes à confirmer" : "commande à confirmer"} detail="vérifier le stock, puis répondre" fort large onClick={() => aller("commandes", "confirmer")} />}
        <Tache n={colliersAFaire} unite={colliersAFaire > 1 ? "colliers à faire" : "collier à faire"} detail={`${aFaire.length} commande${aFaire.length > 1 ? "s" : ""}`} fort={colliersAFaire > 0} onClick={() => aller("commandes", "afaire")} />
        <Tache n={pretes.length} unite={pretes.length > 1 ? "prêtes à livrer" : "prête à livrer"} detail="voir la tournée" onClick={() => aller("tournees")} />
        <Tache n={aEncaisser} unite="₪ à encaisser" detail={`${pretes.length + remises.length} commande${pretes.length + remises.length > 1 ? "s" : ""}`} onClick={() => aller("commandes", "encaisser")} />
        <Tache n={bas.length} unite={bas.length > 1 ? "matières à racheter" : "matière à racheter"} detail="voir le stock" fort={bas.length > 0} onClick={() => aller("stock")} />
      </div>

      {nouvelles.length > 0 && (
        <>
          <h2 className="ad__sous">Prochaines commandes</h2>
          <ul className="ad__liste">{nouvelles.map((c) => <CarteCommande key={c.id} c={c} />)}</ul>
          {aFaire.length > nouvelles.length && <button type="button" className="ad__lien" onClick={() => aller("commandes", "afaire")}>Voir les {aFaire.length} commandes à faire</button>}
        </>
      )}
      {nouvelles.length === 0 && <p className="ad__vide">Aucune commande à faire. Profitez-en pour publier un nouveau collier !</p>}

      <h2 className="ad__sous">Ce mois-ci</h2>
      <dl className="ad__chiffres">
        <div><dt>Encaissé</dt><dd>{ca} ₪</dd></div>
        <div className="ad__fort"><dt>Marge (avant dépenses)</dt><dd>{marge} ₪</dd></div>
        <div><dt>Commandes payées</dt><dd>{payeesMois.length}</dd></div>
      </dl>
      <button type="button" className="ad__lien" onClick={() => aller("bilan")}>Voir le bilan complet</button>
    </section>
  );
}

function Tache({ n, unite, detail, onClick, fort, large }: { n: number; unite: string; detail: string; onClick: () => void; fort?: boolean; large?: boolean }) {
  return (
    <button type="button" className={`tache${fort ? " tache--fort" : ""}${large ? " tache--large" : ""}`} onClick={onClick}>
      <span className="tache__n">{n}</span>
      <span className="tache__txt"><strong>{unite}</strong><small>{detail}</small></span>
    </button>
  );
}
