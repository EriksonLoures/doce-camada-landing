// Durante o Natal, a página inicial é a página de Natal.
// O cardápio de sempre fica em /cardapio. Para voltar ao normal depois do
// Natal, troque este arquivo pelo conteúdo de app/cardapio/page.js.
import "./natal/natal.css";
import NatalLanding from "../components/natal/NatalLanding";
import { site } from "../data/site";

export const metadata = {
  title: `Natal ${site.name} — tortas e presentes para a ceia`,
  description:
    "Tortas, taças e biscoitos amanteigados para a ceia e para presentear. Encomende o seu Natal pelo WhatsApp.",
};

export default function Home() {
  return <NatalLanding />;
}
