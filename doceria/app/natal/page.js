import "./natal.css";
import NatalLanding from "../../components/natal/NatalLanding";
import { site } from "../../data/site";

export const metadata = {
  title: `Natal ${site.name} — tortas e presentes para a ceia`,
  description:
    "Tortas, taças e biscoitos amanteigados para a ceia e para presentear. Encomende o seu Natal pelo WhatsApp.",
};

export default function NatalPage() {
  return <NatalLanding />;
}
