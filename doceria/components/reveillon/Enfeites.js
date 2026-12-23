// Enfeites clássicos da página de Réveillon: bandeja de prata, filete e brilhos.
import { useId } from "react";

// Bandeja de prata com borda dourada, onde o doce fica servido.
export function Bandeja() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg className="rv-bandeja" viewBox="0 0 800 150" aria-hidden="true">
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

export function Filete() {
  return (
    <svg className="rv-filete" viewBox="0 0 220 14" aria-hidden="true" fill="none" stroke="#b58a35" strokeWidth="1.2">
      <path d="M0 7H92M128 7H220M110 1.5 115.500 7 110 12.500 104.500 7Z" />
      <path d="M98 7h.01M122 7h.01" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// Posição (%), tamanho (px) e atraso (s) de cada brilho em volta do ano.
const BRILHOS = [[3, 14, 22, 0], [9, 78, 14, 1.4], [22, 2, 16, 2.2], [78, 2, 18, 1.8], [90, 80, 18, 0.4], [97, 12, 24, 1.1]];
export function Brilhos() {
  return BRILHOS.map(([x, y, t, d]) => (
    <svg key={x} className="rv-brilho" viewBox="0 0 24 24" aria-hidden="true" style={{ left: `${x}%`, top: `${y}%`, width: t, animationDelay: `${d}s` }}>
      <path d="M12 0c.8 8 4 11.200 12 12-8 .8-11.200 4-12 12-.8-8-4-11.200-12-12 8-.8 11.200-4 12-12Z" fill="#c9a24d" />
    </svg>
  ));
}
