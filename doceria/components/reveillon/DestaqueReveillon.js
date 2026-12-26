"use client";
// Destaque de Réveillon no topo da página inicial. Some sozinho depois de `ate`.
// Para tirar antes, apague <DestaqueReveillon /> de app/page.js.
import { useEffect, useState } from "react";

const ANO = 2027;
const virada = new Date(`${ANO}-01-01T00:00:00-03:00`).getTime();
const ate = new Date(`${ANO}-01-02T00:00:00-03:00`).getTime();

function frase(agora) {
  if (agora >= virada) return `Feliz ${ANO}!`;
  const dias = Math.floor((virada - agora) / 86400000);
  if (dias === 0) return "A virada é hoje";
  return dias === 1 ? "Falta 1 dia para a virada" : `Faltam ${dias} dias para a virada`;
}

export default function DestaqueReveillon() {
  const [agora, setAgora] = useState(null); // null antes de montar (evita erro de hidratação)
  useEffect(() => {
    const tick = () => setAgora(Date.now());
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);
  if (agora != null && agora >= ate) return null;

  return (
    <section className="reveillon" aria-label={`Réveillon ${ANO}`}>
      <div className="reveillon-inner">
        <div className="reveillon-texto">
          <span className="eyebrow">{agora == null ? "\u00a0" : frase(agora)}</span>
          <h2>Réveillon {ANO}</h2>
          <p>Tortas, taças e bombons abertos para a ceia da virada, feitos por encomenda.</p>
          <a className="btn" href="#cardapio">Escolher o doce da virada</a>
        </div>
        <div className="reveillon-ano">
          <span aria-hidden="true">{String(ANO).slice(0, 2)}</span>
          <img src="/images/red-velvet-recorte.webp" width="627" height="900" alt="Taça Red Velvet com morangos" />
          <span aria-hidden="true">{String(ANO).slice(2)}</span>
        </div>
      </div>
    </section>
  );
}
