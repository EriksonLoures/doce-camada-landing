"use client";
import { useEffect, useState } from "react";
import { site, products, categories, favoritas, priceFor, formatPrice, gruposLivres, alternar, limitarQtd, QTD_MAX, detalhesItem } from "../data/site";
import { useCart } from "./cart/useCart";
import { useEnvioPedido, CAMPOS, AVISO_TIPO } from "./cart/useEnvioPedido";

function CartIcon({ size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" />
      <circle cx="10" cy="20" r="1.3" />
      <circle cx="17" cy="20" r="1.3" />
    </svg>
  );
}

function WhatsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5 0 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />
    </svg>
  );
}

function Card({ p, featured = false }) {
  const [sel, setSel] = useState(() =>
    Object.fromEntries(p.options.filter((o) => !o.livre).map((o) => [o.label, o.choices[0]]))
  );
  const grupos = gruposLivres(p);
  const [extras, setExtras] = useState({});
  const [qtd, setQtd] = useState(1);
  const price = priceFor(p, sel);
  const total = price != null ? price * qtd : null;
  const { add } = useCart();
  const [added, setAdded] = useState(false);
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
    <article className={featured ? "card featured" : "card"}>
      <div className="media">
        {featured && <span className="badge">Favorita da casa</span>}
        {p.image ? (
          <img src={p.image} alt={p.name} loading="lazy" />
        ) : (
          <div className="noimg" aria-hidden="true">{p.name}</div>
        )}
      </div>

      <div className="body">
        <h4>{p.name}</h4>

        {p.layers.length > 0 && (
          <p className="layers-line">
            <span className="sr-only">Camadas: </span>
            {p.layers.join(" · ")}
          </p>
        )}

        <div className="options">
          {p.options.filter((o) => !o.livre).map((o) => (
            <div key={o.label} className="opt" role="radiogroup" aria-label={o.label}>
              <span className="opt-label">{o.label}</span>
              <div className="seg" style={{ "--n": o.choices.length }}>
                {o.choices.map((c) => (
                  <label key={c}>
                    <input
                      type="radio"
                      name={`${p.id}-${o.label}`}
                      checked={sel[o.label] === c}
                      onChange={() => setSel({ ...sel, [o.label]: c })}
                    />
                    <span>{c}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          {grupos.map((g) => {
            const atuais = extras[g.key] || [];
            return (
              <div key={g.key} className="opt" role="group" aria-label={g.unica ? `${g.label}: escolha uma` : g.label}>
                <span className="opt-label">{g.label}</span>
                <div className="pick">
                  {g.choices.map((c) => {
                    const on = atuais.includes(c);
                    return (
                      <label key={c}>
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => setExtras({ ...extras, [g.key]: alternar(g, atuais, c) })}
                        />
                        <span>{c}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="opt" role="group" aria-label="Quantidade">
            <span className="opt-label">Quantidade</span>
            <div className="qty">
              <button type="button" aria-label={`Diminuir quantidade de ${p.name}`} disabled={qtd <= 1} onClick={() => setQtd(limitarQtd(qtd - 1))}>−</button>
              <output aria-live="polite">{qtd}</output>
              <button type="button" aria-label={`Aumentar quantidade de ${p.name}`} disabled={qtd >= QTD_MAX} onClick={() => setQtd(limitarQtd(qtd + 1))}>+</button>
            </div>
          </div>
        </div>
      </div>

      <div className="buy">
        <div className="price" aria-live="polite">
          <small>{qtd > 1 && price != null ? `Total (${qtd} × ${formatPrice(price)})` : "Valor"}</small>
          <strong className={price == null ? "ask" : undefined}>
            {total != null ? formatPrice(total) : "Sob consulta"}
          </strong>
          {price != null && <small className="pay">{site.pagamento}</small>}
        </div>
        <button type="button" className="btn" onClick={adicionar}>
          {added ? "✓ Adicionado" : <><CartIcon /> Adicionar</>}
        </button>
      </div>
    </article>
  );
}

function Cart() {
  const { items, count, total, temSobConsulta, setQtd, remove, clear } = useCart();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const pedido = useEnvioPedido({ items, total, temSobConsulta });

  return (
    <>
      <button
        type="button"
        className="cart-fab"
        onClick={() => setOpen(true)}
        aria-label={`Abrir carrinho, ${count} ${count === 1 ? "item" : "itens"}`}
      >
        <CartIcon size={20} />
        <span>{count > 0 ? `Carrinho · ${formatPrice(total)}` : "Carrinho"}</span>
        {count > 0 && <b className="cart-count">{count}</b>}
      </button>

      {open && (
        <div className="cart-layer" role="dialog" aria-modal="true" aria-label="Seu carrinho">
          <div className="cart-backdrop" onClick={() => setOpen(false)} />
          <aside className="cart-panel">
            <div className="cart-head">
              <h2><CartIcon size={22} /> Seu carrinho</h2>
              <button type="button" className="cart-close" onClick={() => setOpen(false)} aria-label="Fechar carrinho">×</button>
            </div>

            {items.length === 0 ? (
              <div className="cart-empty">
                <p><strong>Seu carrinho está vazio</strong></p>
                <p>Escolha os doces, a quantidade e toque em Adicionar.</p>
                <button type="button" className="btn ghost" onClick={() => setOpen(false)}>Ver o cardápio</button>
              </div>
            ) : (
              <div className="cart-scroll">
                <ul className="cart-list">
                  {items.map((it) => {
                    const p = products.find((x) => x.id === it.id);
                    const det = p ? detalhesItem(p, it.sel, it.extras) : "";
                    return (
                      <li key={it.key}>
                        {it.image && <img src={it.image} alt="" />}
                        <div className="cart-item">
                          <div className="cart-row">
                            <strong className="cart-name">{it.name}</strong>
                            <button type="button" className="cart-remove" onClick={() => remove(it.key)}>Remover</button>
                          </div>
                          {det && <small>{det}</small>}
                          <div className="cart-row">
                            <div className="qty qty-sm">
                              <button type="button" aria-label={`Diminuir quantidade de ${it.name}`} disabled={it.qtd <= 1} onClick={() => setQtd(it.key, it.qtd - 1)}>−</button>
                              <output>{it.qtd}</output>
                              <button type="button" aria-label={`Aumentar quantidade de ${it.name}`} disabled={it.qtd >= QTD_MAX} onClick={() => setQtd(it.key, it.qtd + 1)}>+</button>
                            </div>
                            <strong className="cart-price">{it.price != null ? formatPrice(it.price * it.qtd) : "Sob consulta"}</strong>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="cart-foot">
                  <div className="cart-row">
                    <div className="price">
                      <small>Total ({count} {count === 1 ? "item" : "itens"})</small>
                      {temSobConsulta && <small>Mais itens sob consulta</small>}
                    </div>
                    <div className="price">
                      <strong>{formatPrice(total)}</strong>
                      <small className="pay">{site.pagamento}</small>
                    </div>
                  </div>
                  <form className="cart-form" onSubmit={pedido.enviar} noValidate>
                    <p>Para enviarmos o pedido, conte quem é você:</p>
                    <div className="cart-campos">
                      {CAMPOS.filter((c) => !c.endereco).map((c) => (
                        <div key={c.name}>
                          <input type={c.type || "text"} name={c.name} data-campo={c.name} inputMode={c.inputMode} autoComplete={c.autoComplete}
                            placeholder={c.placeholder} aria-label={c.placeholder}
                            value={pedido.dados[c.name]} onChange={(e) => pedido.mudar(c.name, e.target.value)} />
                        </div>
                      ))}
                    </div>
                    <fieldset className="cart-tipo">
                      <legend className="cart-grupo">Como você quer receber?</legend>
                      <div className="cart-tipo-opcoes">
                        {[["entrega", "Entrega"], ["retirada", "Retirada no local"]].map(([v, t], i) => (
                          <button key={v} type="button" data-campo={i === 0 ? "tipo" : undefined} aria-pressed={pedido.tipo === v} onClick={() => pedido.setTipo(v)}>
                            {pedido.tipo === v ? "✓ " : ""}{t}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    {pedido.tipo && (
                      <p className="cart-aviso-entrega">{AVISO_TIPO[pedido.tipo]}</p>
                    )}
                    {pedido.tipo === "entrega" && (
                      <div className="cart-campos">
                        <p className="cart-grupo">Endereço de entrega</p>
                        {CAMPOS.filter((c) => c.endereco).map((c) => (
                          <div key={c.name} className={c.meia ? "meia" : undefined}>
                            <input type={c.type || "text"} name={c.name} data-campo={c.name} inputMode={c.inputMode} autoComplete={c.autoComplete}
                            placeholder={c.placeholder} aria-label={c.placeholder}
                            value={pedido.dados[c.name]} onChange={(e) => pedido.mudar(c.name, e.target.value)} />
                            {c.name === "cep" && <small aria-live="polite" className="cart-dica">{pedido.cepAviso}</small>}
                          </div>
                        ))}
                      </div>
                    )}
                    {pedido.tipo && (
                      <label className="cart-data">
                        <span className="cart-grupo">{pedido.tipo === "entrega" ? "Data da entrega" : "Data da retirada"}</span>
                        <input type="text" name="data" data-campo="data" inputMode="numeric" placeholder="dd/mm/aaaa" maxLength={10} autoComplete="off" value={pedido.dataTexto} onChange={(e) => pedido.setData(e.target.value)} />
                      </label>
                    )}
                    {pedido.erro && <p role="alert" className="cart-erro">{pedido.erro}</p>}
                    <p className="cart-instrucao">Ao tocar no botão abaixo, o WhatsApp abre com o seu pedido pronto. Toque em enviar no WhatsApp para confirmar a encomenda.</p>
                    <button type="submit" className="btn" disabled={pedido.enviando}>
                      <WhatsIcon /> {pedido.enviando ? "Registrando o pedido…" : "Enviar pedido pelo WhatsApp"}
                    </button>
                    {pedido.ultimoId && !pedido.enviando && (
                      <p className="cart-ok">Pedido {pedido.ultimoId} registrado. Só falta tocar em enviar no WhatsApp.</p>
                    )}
                  </form>
                  <button type="button" className="cart-clear" onClick={clear}>Esvaziar carrinho</button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}

export default function Menu() {
  const destaques = favoritas.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  return (
    <>
      <Cart />
      {destaques.length > 0 && (
        <section className="cat cat-featured" aria-labelledby="cat-favoritas">
          <header className="cat-head">
            <h3 id="cat-favoritas">Favoritas da casa</h3>
            <p>{destaques.map((p) => p.name).join(" e ")}</p>
          </header>
          <div className="cards-grid">
            {destaques.map((p) => (
              <Card key={p.id} p={p} featured />
            ))}
          </div>
        </section>
      )}
      {categories.map((cat) => (
        <section key={cat.id} className="cat" aria-labelledby={`cat-${cat.id}`}>
          <header className="cat-head">
            <h3 id={`cat-${cat.id}`}>{cat.title}</h3>
            <p>{cat.note}</p>
          </header>
          <div className="cards-grid">
            {products
              .filter((p) => p.category === cat.id && !favoritas.includes(p.id))
              .map((p) => (
                <Card key={p.id} p={p} />
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
