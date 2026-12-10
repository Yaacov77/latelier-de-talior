import type { Metadata } from "next";
import CommandeForm from "@/components/CommandeForm";

export const metadata: Metadata = {
  title: "Ma commande",
  description: "Vérifiez votre commande, indiquez où vous livrer et envoyez-la à Talior.",
  robots: { index: false },
};

export default function Commande() {
  return (
    <section className="section commande">
      <h1 className="section__titre">Ma commande</h1>
      <CommandeForm />
    </section>
  );
}
