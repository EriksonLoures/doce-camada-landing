// Página inicial: tema original da Doce Camada.
// Para um tema de época (ex.: Natal), troque este arquivo pelo conteúdo de app/natal/page.js,
// ajustando os caminhos, e devolva este conteúdo a app/cardapio/page.js.
import DestaqueReveillon from "../components/reveillon/DestaqueReveillon";
import "../components/reveillon/destaque.css";
import Menu from "../components/Menu";
import { site, waLink } from "../data/site";

export default function Home() {
  const hello = waLink("Olá! Gostaria de fazer uma encomenda.");
  return (
    <>
      <header className="top">
        <div className="top-inner">
          <a className="brand" href="/">{site.name}</a>
          <nav>
            <a href="#cardapio">Cardápio</a>
            <a className="btn small" href={hello} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </nav>
        </div>
      </header>

      <main>
        <DestaqueReveillon />
        <section className="hero">
          <div className="hero-text">
            <span className="eyebrow">Doceria por encomenda</span>
            <h1>Doces em camadas, feitos para dividir.</h1>
            <p>Tortas, bombons abertos, taças e biscoitos amanteigados. Escolha o tamanho, veja o valor e peça direto pelo WhatsApp.</p>
            <div className="cta">
              <a className="btn" href="#cardapio">Ver cardápio</a>
              <a className="btn ghost" href={hello} target="_blank" rel="noopener noreferrer">Falar com a gente</a>
            </div>
          </div>
          <div className="hero-art">
            <img className="hero-img" src="/images/bombom-morango.jpg" alt="Bombom Aberto de Morango com mousse de chocolate" />
          </div>
        </section>

        <ul className="perks">
          <li><strong>Feito por encomenda</strong><span>Preparado para o seu dia</span></li>
          <li><strong>Dois tamanhos</strong><span>6 a 8 ou 10 a 15 pessoas</span></li>
          <li><strong>Pedido fácil</strong><span>O valor já vai na mensagem</span></li>
        </ul>

        <section id="cardapio" className="menu">
          <div className="menu-head">
            <h2>Cardápio</h2>
            <p>Escolha as opções e a quantidade de cada doce e toque em <strong>Adicionar</strong>. No carrinho, envie todos os doces de uma vez pelo WhatsApp.</p>
          </div>
          <Menu />
        </section>
      </main>

      <footer>
        <h2>Bateu vontade?</h2>
        <p>Encomendas pelo WhatsApp.</p>
        <a className="btn" href={hello} target="_blank" rel="noopener noreferrer">Fazer encomenda</a>
      </footer>
    </>
  );
}
