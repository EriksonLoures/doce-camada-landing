"use client";
import { useEffect, useRef, useState } from "react";
import { site, products, waLink, priceFor, formatPrice, gruposLivres, alternar, limitarQtd, favoritas, QTD_MAX } from "../../data/site";
import { reveillon } from "../../data/reveillon";
import CartDrawer, { CartIcon } from "../natal/CartDrawer";
import { useCart } from "../cart/useCart";
import Fogos from "./Fogos";
import { Onda } from "./Ondas";

const byId = (id) => products.find((p) => p.id === id);
const pedidos = reveillon.pedidos.map((c) => ({ ...c, p: byId(c.id) })).filter((c) => c.p);
const lembrancas = reveillon.lembrancas.map(byId).filter(Boolean);
// "Morangos, mousse de chocolate…": só a primeira palavra com maiúscula.
const ingredientes = (p) => p.layers.map((l, i) => (i ? l[0].toLowerCase() + l.slice(1) : l)).join(", ");
const FESTA = { reveillon: true, teste: reveillon.teste };
const ola = waLink(`${reveillon.teste ? "*TESTE* " : ""}Olá! Quero fazer uma encomenda de Réveillon.`);

/* ───────── contagem para a virada ───────── */

const viradaMs = new Date(reveillon.virada).getTime();
const dois = (n) => String(n).padStart(2, "0");

function Contagem() {
  const [falta, setFalta] = useState(null); // null antes de montar (evita erro de hidratação)
  useEffect(() => {
    const tick = () => setFalta(Math.max(0, viradaMs - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  if (falta === 0) return <p className="rv-feliz">Feliz {reveillon.ano}!</p>;
  const t = falta ?? 0;
  const partes = [
    [Math.floor(t / 86400000), "dias"],
    [Math.floor(t / 3600000) % 24, "horas"],
    [Math.floor(t / 60000) % 60, "min"],
    [Math.floor(t / 1000) % 60, "seg"],
  ];
  return (
    <div className="rv-contagem" role="timer" aria-live="off">
      <p>Para a virada faltam</p>
      <dl>
        {partes.map(([v, nome]) => (
          <div key={nome}>
            <dd>{falta == null ? "--" : dois(v)}</dd>
            <dt>{nome}</dt>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ───────── camadas de cor: escolha pelo pedido do ano ───────── */

function Camadas() {
  const [aberta, setAberta] = useState(pedidos[0]?.id);
  return (
    <div className="rv-camadas">
      {pedidos.map(({ id, cor, pedido, fundo, tinta, texto, p }) => {
        const on = aberta === id;
        return (
          <div key={id} className={`rv-camada${on ? " aberta" : ""}`} style={{ "--fundo": fundo, "--tinta": tinta }}>
            <h3>
              <button type="button" aria-expanded={on} aria-controls={`camada-${id}`} onClick={() => setAberta(on ? null : id)}>
                <span className="rv-cor">{cor}</span>
                <span className="rv-pedido">{pedido}</span>
                <span className="rv-sinal" aria-hidden="true" />
              </button>
            </h3>
            <div className="rv-dentro" id={`camada-${id}`} inert={!on}>
              <div>
                <div className="rv-conteudo">
                  <div>
                    <p className="rv-nome">{p.name}</p>
                    <p>{texto}</p>
                    <a className="rv-btn rv-btn-tinta" href={`#doce-${id}`}>Escolher este doce</a>
                  </div>
                  <img src={p.image} alt={p.name} loading="lazy" />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ───────── card de produto ───────── */

function Card({ p, tom, semFoto = false }) {
  const fixas = p.options.filter((o) => !o.livre);
  const [sel, setSel] = useState(() => Object.fromEntries(fixas.map((o) => [o.label, o.choices[0]])));
  const [extras, setExtras] = useState({});
  const [qtd, setQtd] = useState(1);
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  const price = priceFor(p, sel);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(t);
  }, [added]);

  const adicionar = () => {
    add(p, sel, extras, price, qtd);
    setQtd(1);
    setAdded(true);
  };

  return (
    <article className="rv-card" id={`doce-${p.id}`}>
      {!semFoto && (
        <div className="rv-foto">
          <img src={p.image} alt={p.name} loading="lazy" />
          {tom && <span className="rv-tom" style={{ background: tom.fundo, color: tom.tinta }}>{tom.cor}: {tom.pedido.toLowerCase()}</span>}
        </div>
      )}
      <div className="rv-corpo">
        <h3>{p.name}</h3>
        {favoritas.includes(p.id) && <p className="rv-favorita">Favorita da casa</p>}
        <p className="rv-lista">{ingredientes(p)}</p>

        {fixas.map((o) => (
          <fieldset key={o.label}>
            <legend>{o.label}</legend>
            <div className="rv-seg">
              {o.choices.map((c) => (
                <label key={c}>
                  <input type="radio" name={`rv-${p.id}-${o.label}`} checked={sel[o.label] === c} onChange={() => setSel({ ...sel, [o.label]: c })} />
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        {gruposLivres(p).map((g) => {
          const atuais = extras[g.key] || [];
          return (
            <fieldset key={g.key}>
              <legend>{g.unica ? `${g.label}: escolha uma` : g.label}</legend>
              <div className="rv-livres">
                {g.choices.map((c) => (
                  <label key={c}>
                    <input type="checkbox" checked={atuais.includes(c)} onChange={() => setExtras({ ...extras, [g.key]: alternar(g, atuais, c) })} />
                    <span>{atuais.includes(c) ? "✓" : "+"} {c}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}

        <div className="rv-pe">
          <div className="rv-qtd" role="group" aria-label={`Quantidade de ${p.name}`}>
            <button type="button" aria-label="Diminuir quantidade" disabled={qtd <= 1} onClick={() => setQtd(limitarQtd(qtd - 1))}>−</button>
            <output aria-live="polite">{qtd}</output>
            <button type="button" aria-label="Aumentar quantidade" disabled={qtd >= QTD_MAX} onClick={() => setQtd(limitarQtd(qtd + 1))}>+</button>
          </div>
          <strong aria-live="polite">{price != null ? formatPrice(price * qtd) : "Sob consulta"}</strong>
          <button type="button" className="rv-btn rv-btn-noite" onClick={adicionar}>
            {added ? "✓ Adicionado" : <><CartIcon /> Adicionar</>}
          </button>
        </div>
      </div>
    </article>
  );
}

/* ───────── página ───────── */

export default function ReveillonLanding() {
  const cart = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const taca = useRef(null);

  return (
    <div className="reveillon-page">
      {reveillon.teste && <p className="rv-teste">Modo de teste: os pedidos feitos aqui não entram na planilha.</p>}

      <header className="rv-topo">
        <a href="#inicio" className="rv-marca">{site.name}</a>
        <nav>
          <a href="#pedidos">Cores da virada</a>
          <a href="#doces">Doces</a>
          <a href="#lembrancas">Lembrancinhas</a>
        </nav>
        <button type="button" className="rv-btn rv-btn-ouro" onClick={() => setCartOpen(true)} aria-label={`Abrir carrinho, ${cart.count} ${cart.count === 1 ? "item" : "itens"}`}>
          <CartIcon /> Carrinho{cart.count > 0 && <b>{cart.count}</b>}
        </button>
      </header>

      <main>
        <section className="rv-hero" id="inicio">
          <Fogos ancora={taca} />
          <div className="rv-chamada">
            <h1>Vire o ano em camadas</h1>
            <p>Tortas, taças e bombons abertos para a ceia de Réveillon, feitos por encomenda.</p>
            <a className="rv-btn rv-btn-ouro rv-grande" href="#pedidos">Escolher o doce da virada</a>
          </div>
          <div className="rv-mar">
            <Onda cor="#1c2f78" topo="46%" n={2} altura={14} fase={0} tempo={13} />
            <Onda cor="#21459a" topo="54%" n={3} altura={18} fase={-120} tempo={11} />
            <Onda cor="#2a66b4" topo="62%" n={2} altura={22} fase={-300} tempo={12} />
            <img ref={taca} className="rv-taca" src="/images/red-velvet-recorte.webp" width="592" height="850" alt="Taça Red Velvet com morangos, entre os números 20 e 27 escritos com fogos" />
            <Onda cor="#3f8fcb" topo="74%" n={3} altura={24} fase={-60} tempo={9} />
            <Onda cor="#7dbfe0" topo="81%" n={2} altura={24} fase={-420} tempo={10} />
            <Onda cor="#c4e4f1" topo="88%" n={3} altura={22} fase={-200} tempo={8} />
            <Onda cor="#ffffff" topo="94%" n={2} altura={18} fase={-90} tempo={9} />
          </div>
        </section>

        <section className="rv-faixa">
          <Contagem />
          {reveillon.prazo && <p className="rv-prazo">Encomendas até {reveillon.prazo}.</p>}
          {reveillon.promo && <p className="rv-prazo">{reveillon.promo}</p>}
        </section>

        <section className="rv-secao" id="pedidos">
          <div className="rv-cabeca">
            <h2>Qual é o seu pedido para {reveillon.ano}?</h2>
            <p>Na virada, cada cor traz um desejo. Escolha o seu e veja o doce que combina com ele.</p>
          </div>
          <Camadas />
        </section>

        <section className="rv-secao" id="doces">
          <div className="rv-cabeca">
            <h2>Doces para a ceia da virada</h2>
            <p>Escolha o tamanho, veja o valor e monte o seu pedido.</p>
          </div>
          <div className="rv-grade">
            {pedidos.map((c) => <Card key={c.id} p={c.p} tom={c} />)}
          </div>
        </section>

        <section className="rv-lembrancas" id="lembrancas">
          <div className="rv-secao">
            <div className="rv-cabeca">
              <h2>Uma lembrancinha para quem abriu a casa</h2>
              <p>Biscoitos amanteigados em saquinho ou caixinha de 100g, prontos para presentear.</p>
            </div>
            <div className="rv-dupla">
              <img src="/images/biscoito-tradicional.jpg" alt="Biscoitos amanteigados em saquinho e em caixinha" loading="lazy" />
              {lembrancas.map((p) => <Card key={p.id} p={p} semFoto />)}
            </div>
          </div>
        </section>

        <section className="rv-amanhecer">
          <div className="rv-chamada">
            <h2>Comece {reveillon.ano} com a sobremesa garantida</h2>
            <p>Tudo é feito por encomenda. Quanto antes você pedir, melhor!</p>
            <a className="rv-btn rv-btn-noite rv-grande" href={ola} target="_blank" rel="noopener noreferrer">Encomendar pelo WhatsApp</a>
          </div>
          <div className="rv-horizonte">
            <span className="rv-sol" aria-hidden="true" />
            <Onda cor="#f08a6c" topo="50%" n={2} altura={16} tempo={12} />
            <img src="/images/bombom-uva-recorte.webp" alt="Bombom Aberto de Uva" loading="lazy" />
            <Onda cor="#c95a6b" topo="72%" n={3} altura={22} fase={-120} tempo={10} />
            <Onda cor="#5c3a78" topo="83%" n={2} altura={22} fase={-300} tempo={11} />
            <Onda cor="#141c4d" topo="92%" n={3} altura={18} fase={-60} tempo={9} />
          </div>
        </section>
      </main>

      <footer className="rv-rodape">
        <p suppressHydrationWarning>© {new Date().getFullYear()} {site.name}. Todos os direitos reservados.</p>
      </footer>

      <div className="rv-barra">
        {cart.count > 0 ? (
          <button type="button" className="rv-btn rv-btn-ouro" onClick={() => setCartOpen(true)}>
            <CartIcon /> Ver carrinho ({cart.count}) · {formatPrice(cart.total)}
          </button>
        ) : (
          <a className="rv-btn rv-btn-ouro" href={ola} target="_blank" rel="noopener noreferrer">Encomendar meu doce para o Réveillon</a>
        )}
      </div>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} festa={FESTA} />
    </div>
  );
}
