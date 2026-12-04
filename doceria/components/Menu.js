"use client";
import { useState } from "react";
import { products, categories, favoritas, waLink, priceFor, formatPrice, pedidoTexto, gruposLivres, alternar, limitarQtd, QTD_MAX } from "../data/site";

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
  const msg = pedidoTexto("Olá! Quero encomendar", p, sel, extras, price, qtd);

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
          <ul className="layers" aria-label="Camadas">
            {p.layers.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        )}

        <div className="options">
          {p.options.filter((o) => !o.livre).map((o) => (
            <fieldset key={o.label}>
              <legend>{o.label}</legend>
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
            </fieldset>
          ))}

          {grupos.map((g) => {
            const atuais = extras[g.key] || [];
            return (
              <fieldset key={g.key}>
                <legend>{g.unica ? `${g.label}: escolha uma` : g.label}</legend>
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
              </fieldset>
            );
          })}

          <fieldset>
            <legend>Quantidade</legend>
            <div className="qty">
              <button type="button" aria-label={`Diminuir quantidade de ${p.name}`} disabled={qtd <= 1} onClick={() => setQtd(limitarQtd(qtd - 1))}>−</button>
              <output aria-live="polite">{qtd}</output>
              <button type="button" aria-label={`Aumentar quantidade de ${p.name}`} disabled={qtd >= QTD_MAX} onClick={() => setQtd(limitarQtd(qtd + 1))}>+</button>
            </div>
          </fieldset>
        </div>
      </div>

      <div className="buy">
        <div className="price" aria-live="polite">
          <small>{qtd > 1 && price != null ? `Total (${qtd} × ${formatPrice(price)})` : "Valor"}</small>
          <strong className={price == null ? "ask" : undefined}>
            {total != null ? formatPrice(total) : "Sob consulta"}
          </strong>
        </div>
        <a className="btn" href={waLink(msg)} target="_blank" rel="noopener noreferrer">
          <WhatsIcon />
          Pedir
        </a>
      </div>
    </article>
  );
}

export default function Menu() {
  const destaques = favoritas.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  return (
    <>
      {destaques.length > 0 && (
        <section className="cat cat-featured" aria-labelledby="cat-favoritas">
          <header className="cat-head">
            <h3 id="cat-favoritas">Favoritas da casa</h3>
            <p>{destaques.map((p) => p.name).join(" e ")}</p>
          </header>
          <div className="grid">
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
          <div className="grid">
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
