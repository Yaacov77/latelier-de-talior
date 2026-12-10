import Image from "next/image";
import { chemin } from "@/lib/chemin";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import OrderButtons from "@/components/OrderButtons";
import { produits, trouverProduit } from "@/data/produits";
import { lienInstagram, site } from "@/config/site";

const ordreLexique = ["sweet-hai", "ahava", "shalom", "mazal", "or", "keshet", "haktiva"];
const lexique = ordreLexique.map((s) => trouverProduit(s)!).filter(Boolean);
const shalom = trouverProduit("shalom")!;

export default function Accueil() {
  return (
    <>
      <section className="hero">
        <div className="hero__texte">
          <p className="surtitre">Bijoux remplis de sens</p>
          <h1 className="hero__titre">Chaque collier porte un mot.</h1>
          <p className="hero__sous">
            Haï, Ahava, Shalom, Mazal&hellip; Chaque modèle de l&rsquo;atelier porte un mot en hébreu et le symbole qui va avec.
          </p>
          <div className="hero__actions">
            <Link href="/#creations" className="btn btn--plein">Voir les créations</Link>
            <Link href="/#commander" className="btn btn--contour">Comment commander</Link>
          </div>
        </div>
        <div className="hero__visuel">
          <svg className="hero__arc" viewBox="0 0 400 480" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
            <path d="M 30 470 C 8 250, 70 30, 200 30 C 330 30, 392 250, 370 470" pathLength="1" />
          </svg>
          <div className="hero__photo">
            <Image
              src={chemin(shalom.photo)}
              alt={`Collier ${shalom.nom}, perles de pierres colorées et pendentif Haï argenté`}
              fill
              sizes="(min-width: 900px) 40vw, 80vw"
              priority
            />
          </div>
        </div>
      </section>

      <section className="lexique" aria-label="Lexique des modèles">
        <ul className="lexique__liste">
          {lexique.map((p) => (
            <li key={p.slug}>
              <Link href={`/creations/${p.slug}`} className="mot">
                <span className="mot__hebreu" lang="he" dir="rtl">{p.hebreu}</span>
                <span className="mot__sens">{p.sens}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" id="creations">
        <h2 className="section__titre">Les créations</h2>
        <p className="section__intro">Dix colliers, dix mots. Touchez un modèle pour découvrir son sens.</p>
        <div className="grille">
          {produits.map((p, i) => (
            <ProductCard key={p.slug} produit={p} priority={i < 2} />
          ))}
        </div>
      </section>

      <section className="section section--sombre" id="commander">
        <h2 className="section__titre">Comment commander</h2>
        <ol className="etapes">
          <li>
            <span className="etapes__n">1</span>
            <h3>Choisissez</h3>
            <p>Parcourez les créations et repérez le collier qui vous parle.</p>
          </li>
          <li>
            <span className="etapes__n">2</span>
            <h3>Écrivez-moi</h3>
            <p>Un message sur WhatsApp ou Instagram suffit. Je vous confirme la disponibilité et le prix.</p>
          </li>
          <li>
            <span className="etapes__n">3</span>
            <h3>Remise en main propre</h3>
            <p>{site.livraison}</p>
          </li>
        </ol>
        <OrderButtons message="Bonjour ! Je voudrais commander un collier de L'atelier de Talior." />
      </section>

      <section className="section atelier" id="atelier">
        <h2 className="section__titre">L&rsquo;atelier</h2>
        <p>
          L&rsquo;atelier de Talior crée des colliers et des bijoux remplis de sens. Chaque modèle porte un mot en hébreu, la vie,
          l&rsquo;amour, la paix, la chance, et le symbole qui l&rsquo;accompagne. Faits main, pour porter près de soi ce qui compte.
        </p>
        <p>
          Les nouveautés et les promotions sont d&rsquo;abord annoncées sur{" "}
          <a href={lienInstagram} target="_blank" rel="noopener noreferrer">Instagram</a>.
        </p>
      </section>
    </>
  );
}
