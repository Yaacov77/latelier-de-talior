import { lienInstagramDM, lienWhatsApp } from "@/config/site";
import { IconInstagram, IconWhatsApp } from "./Icons";

export default function OrderButtons({ message, secondaire = false }: { message: string; secondaire?: boolean }) {
  const wa = lienWhatsApp(message);
  return (
    <div className="order">
      {wa && (
        <a className={secondaire ? "btn btn--contour" : "btn btn--plein"} href={wa} target="_blank" rel="noopener noreferrer">
          <IconWhatsApp /> {secondaire ? "Écrire sur WhatsApp" : "Commander sur WhatsApp"}
        </a>
      )}
      <a
        className={wa || secondaire ? "btn btn--contour" : "btn btn--plein"}
        href={lienInstagramDM}
        target="_blank"
        rel="noopener noreferrer"
      >
        <IconInstagram /> {wa || secondaire ? "Écrire sur Instagram" : "Commander sur Instagram"}
      </a>
    </div>
  );
}
