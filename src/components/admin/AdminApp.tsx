"use client";

import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Bilan from "./Bilan";
import Commandes from "./Commandes";
import Produits from "./Produits";
import Tournees from "./Tournees";

type Onglet = "commandes" | "tournees" | "produits" | "bilan";
const ONGLETS: { id: Onglet; label: string }[] = [
  { id: "commandes", label: "Commandes" },
  { id: "tournees", label: "Tournées" },
  { id: "produits", label: "Produits" },
  { id: "bilan", label: "Bilan" },
];

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null);
  const [pret, setPret] = useState(false);
  const [onglet, setOnglet] = useState<Onglet>("commandes");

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

  return (
    <div className="ad">
      <header className="ad__haut">
        <strong>L&rsquo;atelier de Talior</strong>
        <button type="button" className="ad__lien" onClick={() => supabase!.auth.signOut()}>Déconnexion</button>
      </header>
      <main className="ad__main">
        {onglet === "commandes" && <Commandes />}
        {onglet === "tournees" && <Tournees />}
        {onglet === "produits" && <Produits />}
        {onglet === "bilan" && <Bilan />}
      </main>
      <nav className="ad__nav" aria-label="Sections">
        {ONGLETS.map((o) => (
          <button key={o.id} type="button" aria-current={onglet === o.id ? "page" : undefined} onClick={() => setOnglet(o.id)}>
            {o.label}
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
