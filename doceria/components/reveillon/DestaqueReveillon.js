"use client";
// Destaque de Réveillon no topo da página inicial. Some sozinho depois de `ate`.
// Para tirar antes, apague <DestaqueReveillon /> de app/page.js.
import { useEffect, useId, useState } from "react";

// Bandeja de prata com borda dourada, onde o doce fica servido.
function Bandeja() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg className="reveillon-bandeja" viewBox="0 0 800 150" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}p`} x1="0" x2="1">
          <stop offset="0" stopColor="#9aa0a9" />
          <stop offset=".22" stopColor="#f7f8fa" />
          <stop offset=".45" stopColor="#c3c8cf" />
          <stop offset=".7" stopColor="#ffffff" />
          <stop offset="1" stopColor="#8f959e" />
        </linearGradient>
        <linearGradient id={`${id}o`} x1="0" x2="1">
          <stop offset="0" stopColor="#a87f2e" />
          <stop offset=".3" stopColor="#f3dfa6" />
          <stop offset=".55" stopColor="#c1973f" />
          <stop offset=".8" stopColor="#f6e6b8" />
          <stop offset="1" stopColor="#a87f2e" />
        </linearGradient>
        <radialGradient id={`${id}s`}>
          <stop offset="0" stopColor="#3a3e46" stopOpacity=".42" />
          <stop offset="1" stopColor="#3a3e46" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="400" cy="112" rx="395" ry="36" fill={`url(#${id}s)`} />
      <ellipse cx="400" cy="74" rx="372" ry="56" fill={`url(#${id}o)`} />
      <ellipse cx="400" cy="68" rx="372" ry="56" fill={`url(#${id}p)`} />
      <ellipse cx="400" cy="68" rx="322" ry="44" fill="none" stroke={`url(#${id}o)`} strokeWidth="2.5" />
      <ellipse cx="400" cy="70" rx="300" ry="39" fill="#dfe2e7" opacity=".75" />
      <ellipse cx="400" cy="66" rx="150" ry="19" fill={`url(#${id}s)`} />
    </svg>
  );
}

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
          <h2>Réveillon {ANO}</h2>
          <p>Tortas, taças e bombons abertos para a ceia da virada, feitos por encomenda.</p>
          <a className="reveillon-btn" href="#cardapio">Escolher o doce da virada</a>
          <p className="reveillon-dias">{agora == null ? "\u00a0" : frase(agora)}</p>
        </div>
        <div className="reveillon-arte">
          <div className="reveillon-ano">
            <span aria-hidden="true">{String(ANO).slice(0, 2)}</span>
            <img src="/images/red-velvet-recorte.webp" width="627" height="900" alt="Taça Red Velvet com morangos" />
            <span aria-hidden="true">{String(ANO).slice(2)}</span>
          </div>
          <Bandeja />
        </div>
      </div>
    </section>
  );
}
