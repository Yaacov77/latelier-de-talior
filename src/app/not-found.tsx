import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section introuvable">
      <p className="fiche__hebreu" lang="he" dir="rtl">חי</p>
      <h1 className="section__titre">Cette page est introuvable</h1>
      <p>Le collier que vous cherchez n&rsquo;existe pas (ou plus). Les autres créations vous attendent.</p>
      <Link href="/#creations" className="btn btn--plein">Voir les créations</Link>
    </section>
  );
}
