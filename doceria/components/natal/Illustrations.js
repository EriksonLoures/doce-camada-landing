"use client";
// Ilustrações de Natal em SVG, com volume (luz, sombra e reflexo) feito
// só com gradientes. Desenhos originais, sem imagens externas.
import { useId } from "react";

const useUid = (name) => `${name}${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

export function GiftBox({ body = "#c71f3a", dark = "#7d0f22", light = "#e8455d", top = "#ff8a9a", className }) {
  const id = useUid("gift");
  return (
    <svg viewBox="0 0 160 170" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-front`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={body} />
        </linearGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={body} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={light} />
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1c9" />
          <stop offset=".45" stopColor="#e3b864" />
          <stop offset="1" stopColor="#9c6a20" />
        </linearGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop offset="0" stopColor="#000" stopOpacity=".45" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="160" rx="62" ry="9" fill={`url(#${id}-shadow)`} />
      {/* faces da caixa */}
      <path d="M18 70 L92 84 L92 156 L18 140 Z" fill={`url(#${id}-front)`} />
      <path d="M92 84 L144 66 L144 138 L92 156 Z" fill={`url(#${id}-side)`} />
      <path d="M18 70 L72 52 L144 66 L92 84 Z" fill={`url(#${id}-top)`} />
      {/* fitas */}
      <path d="M50 76 L64 79 L64 150 L50 147 Z" fill={`url(#${id}-gold)`} />
      <path d="M112 77 L124 73 L124 145 L112 149 Z" fill={`url(#${id}-gold)`} opacity=".9" />
      <path d="M50 76 L64 79 L130 62 L117 59 Z" fill="#f7e2a6" />
      <path d="M38 63 L52 59 L124 74 L111 78 Z" fill="#f0d48f" />
      {/* laço */}
      <path d="M84 66 C60 34 36 46 52 62 C60 70 74 68 84 66 Z" fill={`url(#${id}-gold)`} />
      <path d="M84 66 C100 30 128 40 114 58 C106 68 94 68 84 66 Z" fill={`url(#${id}-gold)`} />
      <path d="M84 66 C70 52 54 50 52 58" fill="none" stroke="#fff3d0" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      <path d="M84 66 L74 92 L82 88 L88 96 Z" fill="#cf9a3e" />
      <ellipse cx="84" cy="65" rx="8" ry="6" fill="#f0d48f" />
      <ellipse cx="82" cy="63" rx="3" ry="2" fill="#fffbe9" opacity=".8" />
      {/* reflexo */}
      <path d="M24 78 L40 81 L40 132 L24 129 Z" fill="#fff" opacity=".12" />
    </svg>
  );
}

export function Ornament({ tone = "gold", className }) {
  const id = useUid("orn");
  const tones = {
    gold: ["#fff6da", "#e8c171", "#b2802c", "#5e3d0c"],
    red: ["#ffd0d6", "#e0425b", "#a3132b", "#4c0612"],
    snow: ["#ffffff", "#f1ebe2", "#bfb3a3", "#6f6457"],
  };
  const [hi, mid, deep, edge] = tones[tone] || tones.gold;
  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-ball`} cx=".36" cy=".32" r=".75">
          <stop offset="0" stopColor={hi} />
          <stop offset=".35" stopColor={mid} />
          <stop offset=".8" stopColor={deep} />
          <stop offset="1" stopColor={edge} />
        </radialGradient>
        <linearGradient id={`${id}-cap`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6220" />
          <stop offset=".4" stopColor="#fbe7ae" />
          <stop offset="1" stopColor="#8a6220" />
        </linearGradient>
      </defs>
      <path d="M60 4 C50 4 50 22 60 22 C70 22 70 4 60 4 Z" fill="none" stroke="#e3b864" strokeWidth="3" />
      <rect x="47" y="20" width="26" height="16" rx="3" fill={`url(#${id}-cap)`} />
      <rect x="47" y="24" width="26" height="2" fill="#6b4a14" opacity=".5" />
      <circle cx="60" cy="88" r="54" fill={`url(#${id}-ball)`} />
      {/* faixa decorativa */}
      <path d="M8 84 C30 98 90 98 112 84" fill="none" stroke="#fff3d0" strokeWidth="3" opacity=".55" />
      <path d="M10 98 C32 112 88 112 110 98" fill="none" stroke="#fff3d0" strokeWidth="1.5" opacity=".35" strokeDasharray="2 6" strokeLinecap="round" />
      {/* reflexos */}
      <ellipse cx="40" cy="64" rx="14" ry="20" fill="#fff" opacity=".35" transform="rotate(-30 40 64)" />
      <ellipse cx="36" cy="58" rx="5" ry="8" fill="#fff" opacity=".85" transform="rotate(-30 36 58)" />
      <path d="M92 118 C100 108 104 98 104 88" fill="none" stroke="#fff" strokeWidth="2" opacity=".25" strokeLinecap="round" />
    </svg>
  );
}

export function CandyCane({ className }) {
  const id = useUid("cane");
  const d = "M70 190 L70 62 C70 30 30 26 26 56";
  return (
    <svg viewBox="0 0 100 200" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".28" />
          <stop offset=".35" stopColor="#000" stopOpacity="0" />
          <stop offset=".65" stopColor="#fff" stopOpacity=".25" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
      </defs>
      <path d={d} fill="none" stroke="#fbf6ec" strokeWidth="20" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#d6213f" strokeWidth="20" strokeLinecap="butt" strokeDasharray="11 13" />
      <path d={d} fill="none" stroke="#e3b864" strokeWidth="4" strokeDasharray="3 21" strokeDashoffset="-14" opacity=".9" />
      <path d={d} fill="none" stroke={`url(#${id}-shade)`} strokeWidth="20" strokeLinecap="round" />
      <path d="M64 186 L64 64 C64 42 42 36 34 50" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
    </svg>
  );
}

// Facetas da estrela: centro, ponta e ponto interno (esquerda / direita).
const pt = (deg, r) => {
  const a = (deg * Math.PI) / 180;
  return `${(50 + r * Math.cos(a)).toFixed(1)} ${(52 + r * Math.sin(a)).toFixed(1)}`;
};
const starFacets = Array.from({ length: 5 }, (_, k) => {
  const tip = -90 + k * 72;
  return [`${pt(tip, 48)} L${pt(tip - 36, 19)}`, `${pt(tip, 48)} L${pt(tip + 36, 19)}`];
});

export function Star({ className }) {
  const id = useUid("star");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff4d0" />
          <stop offset="1" stopColor="#cf9a3e" />
        </linearGradient>
        <linearGradient id={`${id}-b`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3b864" />
          <stop offset="1" stopColor="#8a5e18" />
        </linearGradient>
      </defs>
      {/* cada ponta tem uma face clara e uma escura, o que dá volume */}
      {starFacets.map(([a, b], i) => (
        <g key={i}>
          <path d={`M50 52 L${a} Z`} fill={`url(#${id}-a)`} />
          <path d={`M50 52 L${b} Z`} fill={`url(#${id}-b)`} />
        </g>
      ))}
    </svg>
  );
}
