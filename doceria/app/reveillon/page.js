import "./reveillon.css";
import ReveillonLanding from "../../components/reveillon/ReveillonLanding";
import { site } from "../../data/site";
import { reveillon } from "../../data/reveillon";

export const metadata = {
  title: `Réveillon ${reveillon.ano} ${site.name} — a sobremesa da virada`,
  description: "Tortas, taças e bombons abertos para a ceia de Réveillon. Encomende pelo WhatsApp.",
  // Enquanto for teste, a página não aparece no Google.
  ...(reveillon.teste ? { robots: { index: false, follow: false } } : {}),
};

export default function ReveillonPage() {
  return <ReveillonLanding />;
}
