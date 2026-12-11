"use client";

import type { Session } from "@supabase/supabase-js";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import Accueil from "./Accueil";
import { AdminDataProvider, useAdmin } from "./AdminData";
import Bilan from "./Bilan";
import Clientes from "./Clientes";
import CodesPromo from "./CodesPromo";
import Commandes from "./Commandes";
import Plus from "./Plus";
import Produits from "./Produits";
import Stock from "./Stock";
import Tournees from "./Tournees";

type Onglet = "accueil" | "commandes" | "tournees" | "produits" | "plus" | "stock" | "clientes" | "bilan" | "codes";
const PRINCIPAUX: { id: Onglet; label: string }[] = [
  { id: "accueil", label: "Accueil" },
  { id: "commandes", label: "Commandes" },
  { id: "tournees", label: "Tournées" },
  { id: "produits", label: "Produits" },
  { id: "plus", label: "Plus" },
];
const SOUS_PLUS: Onglet[] = ["stock", "clientes", "bilan", "codes"];

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setPret(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!supabase) {
    return (
      <div className="ad">
        <div className="ad__centre">
          <h1>Espace de gestion</h1>
          <p>La base de données n&rsquo;est pas encore connectée. Suivez le guide <strong>supabase/LISEZ-MOI.md</strong>, puis renseignez les deux clés Supabase.</p>
        </div>
      </div>
    );
  }
  if (!pret) return <div className="ad"><p className="ad__centre">Chargement…</p></div>;
  if (!session) return <div className="ad"><Connexion /></div>;
  return <AdminDataProvider><Interieur /></AdminDataProvider>;
}

function Interieur() {
  const { commandes, matieres } = useAdmin();
  const [onglet, setOnglet] = useState<Onglet>("accueil");
  const [filtre, setFiltre] = useState("afaire");
  const main = useRef<HTMLElement>(null);

  const aller = (o: string, f?: string) => {
    setOnglet(o as Onglet);
    if (f) setFiltre(f);
    main.current?.scrollTo({ top: 0 });
  };
  const aFaire = commandes.filter((c) => c.statut === "a_faire" || c.statut === "a_confirmer").length;
  const bas = matieres.filter((m) => m.qte <= m.seuil).length;
  const actif: Onglet = SOUS_PLUS.includes(onglet) ? "plus" : onglet;
  const badge = (id: Onglet) => (id === "commandes" ? aFaire : id === "plus" ? bas : 0);

  return (
    <div className="ad">
      <header className="ad__haut">
        {SOUS_PLUS.includes(onglet) ? (
          <button type="button" className="ad__lien" onClick={() => aller("plus")}>&larr; Plus</button>
        ) : (
          <strong>L&rsquo;atelier de Talior</strong>
        )}
        <button type="button" className="ad__lien" onClick={() => supabase!.auth.signOut()}>Déconnexion</button>
      </header>
      <main className="ad__main" ref={main}>
        {onglet === "accueil" && <Accueil aller={aller} />}
        {onglet === "commandes" && <Commandes key={filtre} filtreInitial={filtre} />}
        {onglet === "tournees" && <Tournees />}
        {onglet === "produits" && <Produits />}
        {onglet === "plus" && <Plus aller={aller} />}
        {onglet === "stock" && <Stock />}
        {onglet === "clientes" && <Clientes />}
        {onglet === "bilan" && <Bilan />}
        {onglet === "codes" && <CodesPromo />}
      </main>
      <nav className="ad__nav" aria-label="Sections">
        {PRINCIPAUX.map((o) => (
          <button key={o.id} type="button" aria-current={actif === o.id ? "page" : undefined} onClick={() => aller(o.id)}>
            {o.label}
            {badge(o.id) > 0 && <span className="ad__badge" aria-label={`${badge(o.id)} à traiter`}>{badge(o.id)}</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Connexion() {
  const [email, setEmail] = useState("");
  const [mdp, setMdp] = useState("");
  const [erreur, setErreur] = useState("");
  const [charge, setCharge] = useState(false);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setCharge(true);
    setErreur("");
    const { error } = await supabase!.auth.signInWithPassword({ email: email.trim(), password: mdp });
    setCharge(false);
    if (error) setErreur("E-mail ou mot de passe incorrect.");
  }

  return (
    <form className="ad__centre ad__connexion" onSubmit={envoyer}>
      <h1>Espace de gestion</h1>
      <div className="champ">
        <label htmlFor="ad-email">E-mail</label>
        <input id="ad-email" type="email" autoComplete="username" inputMode="email" autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="champ">
        <label htmlFor="ad-mdp">Mot de passe</label>
        <input id="ad-mdp" type="password" autoComplete="current-password" value={mdp} onChange={(e) => setMdp(e.target.value)} required />
      </div>
      {erreur && <p className="champ__err" role="alert">{erreur}</p>}
      <button className="btn btn--plein btn--large" disabled={charge}>{charge ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}
