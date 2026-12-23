"use client";
// Fogos de artifício em canvas: as faíscas se juntam e escrevem "20" e "27",
// um de cada lado da taça. Para fora da tela ou com a aba oculta, e fica
// parado (já escrito) para quem pediu menos movimento no sistema.
import { useEffect, useRef } from "react";

const CORES = ["#ffe9b0", "#ffd36b", "#ffffff", "#ff9d8a", "#ffb7c6"];
const CICLO = 11000; // sobe, abre, brilha e cai
const SUBIDA = 900, ABERTURA = 1300, FIM_BRILHO = 8600;

const sorteio = (a, b) => a + Math.random() * (b - a);
const suave = (t) => 1 - (1 - t) ** 3;

// Brilho pronto numa imagem pequena: mais leve que usar sombra no canvas.
function faisca(cor) {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.18, cor);
  g.addColorStop(0.4, `${cor}55`);
  g.addColorStop(1, `${cor}00`);
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  return c;
}

// Pontos que formam o texto, centrados em (cx, cy).
function pontosDoTexto(texto, tamanho, cx, cy, familia) {
  const c = document.createElement("canvas");
  const w = (c.width = Math.ceil(tamanho * 1.5));
  const h = (c.height = Math.ceil(tamanho * 1.2));
  const x = c.getContext("2d", { willReadFrequently: true });
  x.font = `400 ${tamanho}px ${familia}`;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(texto, w / 2, h / 2);
  const px = x.getImageData(0, 0, w, h).data;
  const passo = Math.max(3.4, tamanho / 26);
  const pts = [];
  for (let j = 0; j < h; j += passo)
    for (let i = 0; i < w; i += passo)
      if (px[(Math.floor(j) * w + Math.floor(i)) * 4 + 3] > 110)
        pts.push([cx - w / 2 + i + sorteio(-passo, passo) * 0.42, cy - h / 2 + j + sorteio(-passo, passo) * 0.42]);
  return pts;
}

export default function Fogos({ ancora }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sprites = CORES.map(faisca);
    let w = 0, h = 0, raf = 0, visivel = true, numeros = [], topoTaca = 0, soltos = [], proximo = 0, vivo = true;
    let inicio = performance.now() - SUBIDA - ABERTURA; // já começa escrito

    const montar = () => {
      const caixa = canvas.getBoundingClientRect();
      const taca = ancora.current?.getBoundingClientRect();
      if (!taca || !caixa.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = caixa.width; h = caixa.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const esq = taca.left - caixa.left, dir = taca.right - caixa.left;
      const cy = taca.top - caixa.top + taca.height * 0.32;
      topoTaca = taca.top - caixa.top;
      const espaco = Math.min(esq, w - dir) - 14;
      const tam = Math.min(espaco / 1.08, taca.height * 0.66);
      const familia = getComputedStyle(canvas).fontFamily;
      const meio = tam * 0.62;
      numeros = [["20", esq - meio], ["27", dir + meio]].map(([t, cx], lado) => ({
        cx, cy, atraso: lado * 260,
        p: pontosDoTexto(t, tam, cx, cy, familia).map(([x, y]) => ({
          x, y, s: sprites[Math.floor(Math.random() * sprites.length)],
          r: sorteio(0.8, 1.35) * Math.max(4.4, tam / 32), f: sorteio(0, 6.28), v: sorteio(0.003, 0.007), g: sorteio(20, 90), d: sorteio(-14, 14),
        })),
      }));
      desenhar(performance.now());
    };

    const estourar = (t) => {
      const s = sprites[Math.floor(Math.random() * sprites.length)];
      const n = 46, alcance = sorteio(0.07, 0.14) * Math.min(w, 1100);
      // Sempre longe do título: nas laterais no computador, junto da taça no celular.
      const largo = w > 900, lado = Math.random() < 0.5 ? sorteio(0.04, 0.17) : sorteio(0.83, 0.96);
      soltos.push({
        t, x: lado * w, y: largo ? sorteio(0.1, 0.32) * h : topoTaca - sorteio(15, 45), s,
        p: Array.from({ length: n }, (_, i) => {
          const a = (i / n) * 6.283 + sorteio(-0.05, 0.05), k = alcance * (i % 2 ? 1 : 0.62) * sorteio(0.9, 1.1);
          return [Math.cos(a) * k, Math.sin(a) * k];
        }),
      });
    };

    const ponto = (s, x, y, r, a) => {
      if (a <= 0.02) return;
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(s, x - r, y - r, r * 2, r * 2);
    };

    const desenhar = (t) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const b of soltos) {
        const k = (t - b.t) / 2200;
        for (const [dx, dy] of b.p) {
          for (let c = 0; c < 4; c++) { // rastro curto
            const q = Math.max(0, k - c * 0.022), e = suave(q);
            ponto(b.s, b.x + dx * e, b.y + dy * e + q * q * 46, 5 - c, (1 - k) * (0.75 - c * 0.17));
          }
        }
      }
      for (const n of numeros) {
        const c = parado ? SUBIDA + ABERTURA + 1 : t - inicio - n.atraso;
        if (c < 0) continue;
        if (c < SUBIDA) {
          const k = suave(c / SUBIDA);
          for (let i = 0; i < 9; i++) ponto(sprites[0], n.cx + Math.sin(c / 60 + i) * 1.5, h * 0.86 + (n.cy - h * 0.86) * k + i * 9, 8 - i * 0.7, 0.9 - i * 0.1);
          continue;
        }
        const e = suave(Math.min(1, (c - SUBIDA) / ABERTURA));
        const q = Math.max(0, (c - FIM_BRILHO) / 1600);
        if (q >= 1) continue;
        for (const p of n.p) {
          const cintila = parado ? 0.9 : 0.72 + 0.28 * Math.sin(t * p.v + p.f);
          ponto(p.s, n.cx + (p.x - n.cx) * e + p.d * q, n.cy + (p.y - n.cy) * e + p.g * q * q, p.r, cintila * (1 - q));
        }
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    };

    const tick = (t) => {
      if (t - inicio > CICLO) inicio = t;
      if (t > proximo) { estourar(t); proximo = t + sorteio(900, 2100); }
      soltos = soltos.filter((b) => t - b.t < 2200);
      desenhar(t);
      raf = requestAnimationFrame(tick);
    };
    const ligar = () => {
      cancelAnimationFrame(raf);
      if (!parado && visivel && !document.hidden) raf = requestAnimationFrame(tick);
    };

    const tela = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ligar(); });
    const tamanho = new ResizeObserver(montar);
    tela.observe(canvas);
    tamanho.observe(canvas);
    if (ancora.current) tamanho.observe(ancora.current);
    document.fonts?.ready.then(() => vivo && montar());
    document.addEventListener("visibilitychange", ligar);
    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      tela.disconnect();
      tamanho.disconnect();
      document.removeEventListener("visibilitychange", ligar);
    };
  }, [ancora]);

  return <canvas ref={ref} className="rv-fogos" aria-hidden="true" />;
}
