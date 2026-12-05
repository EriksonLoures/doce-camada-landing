"use client";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { site, products, waLink, priceFor, formatPrice, gruposLivres, alternar, limitarQtd, QTD_MAX } from "../../data/site";
import { natal } from "../../data/natal";
import Snow from "./Snow";
import CartDrawer, { CartIcon } from "./CartDrawer";
import { useCart } from "../cart/useCart";
import { GiftBox, Ornament, CandyCane, Star } from "./Illustrations";

const byId = (ids) => ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
const helloMsg = "Olá! Quero fazer uma encomenda de Natal.";

/* ───────── peças pequenas ───────── */

function WhatsIcon({ className = "h-[18px] w-[18px]" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.6.5 0 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />
    </svg>
  );
}

// Botão principal: dourado, com brilho no hover.
function GoldButton({ href, children, external, className = "" }) {
  return (
    <motion.a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      className={`cta-glow inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-5 py-3.5 font-figtree text-[14px] font-bold text-pine-950 no-underline min-[360px]:px-6 min-[360px]:text-[15px] shadow-[0_8px_24px_-10px_rgb(227_184_100/.7)] hover:from-gold-200 hover:to-gold-400 ${className}`}
    >
      {children}
    </motion.a>
  );
}

// Botão secundário: vidro, com brilho claro no hover.
function GlassButton({ href, children, external, className = "" }) {
  return (
    <motion.a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      className={`cta-ghost inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[.07] px-5 py-3.5 font-figtree text-[14px] font-semibold min-[360px]:px-6 min-[360px]:text-[15px] text-snow no-underline backdrop-blur-md transition-[box-shadow,background-color] duration-300 hover:bg-white/[.12] ${className}`}
    >
      {children}
    </motion.a>
  );
}

// Ilustração que flutua sem parar (sobe e desce 10px, easeInOut).
function Float({ className = "", duration = 4, delay = 0, tilt = 0, children }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none absolute drop-shadow-[0_18px_22px_rgb(0_0_0/.45)] ${className}`}
      initial={{ y: -10, rotate: tilt }}
      animate={reduce ? { y: 0, rotate: tilt } : { y: [-10, 10], rotate: [tilt - 3, tilt + 3] }}
      transition={reduce ? { duration: 0 } : { duration, delay, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

function Reveal({ as = "div", className, children, delay = 0 }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      variants={fadeUp}
      transition={{ delay }}
    >
      {children}
    </M>
  );
}

function SectionHead({ eyebrow, title, text }) {
  return (
    <Reveal className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
      <p className="mb-3 font-figtree text-xs font-bold tracking-[.02em] text-gold-400">{eyebrow}</p>
      <h2 className="font-gloock text-[clamp(2rem,4.6vw,3.1rem)] leading-[1.08] text-snow">{title}</h2>
      {text && <p className="mt-4 font-figtree text-base leading-relaxed text-snow/70 md:text-lg">{text}</p>}
    </Reveal>
  );
}

/* ───────── contagem para o Natal ───────── */

function useDaysToChristmas() {
  const [days, setDays] = useState(null);
  useEffect(() => {
    const now = new Date();
    let xmas = new Date(now.getFullYear(), 11, 25);
    if (now > new Date(now.getFullYear(), 11, 25, 23, 59)) xmas = new Date(now.getFullYear() + 1, 11, 25);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    setDays(Math.round((xmas - today) / 86400000));
  }, []);
  return days;
}

/* ───────── card de produto ───────── */

function ProductCard({ p, index, featured = false, className = "" }) {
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
    <motion.article
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-40px" }}
      variants={fadeUp}
      transition={{ delay: (index % 3) * 0.08 }}
      whileHover={{ y: -6 }}
      className={`group relative flex flex-col overflow-hidden rounded-[28px] border bg-white/[.06] shadow-[0_30px_60px_-30px_rgb(0_0_0/.8)] backdrop-blur-xl transition-[border-color] duration-300 hover:border-gold-300/60 ${featured ? "border-gold-300/40 ring-1 ring-gold-300/15" : "border-white/15"} ${className}`}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {p.image && (
          <img
            src={p.image}
            alt={p.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-pine-950/80 via-pine-950/10 to-transparent" />
        {featured && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-gold-200 to-gold-400 px-3 py-1.5 font-figtree text-[11px] font-bold uppercase tracking-[.16em] text-pine-950 shadow-[0_6px_18px_-6px_rgb(0_0_0/.6)]">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true" fill="currentColor"><path d="m12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6Z" /></svg>
            Favorita da casa
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 md:p-5">
        <div>
          <h3 className="font-gloock text-[1.3rem] leading-tight text-snow">{p.name}</h3>
          {p.layers.length > 0 && (
            <p className="mt-1.5 font-figtree text-[13px] leading-snug text-snow/60">
              <span className="sr-only">Camadas: </span>
              {p.layers.join(" · ")}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          {p.options.filter((o) => !o.livre).map((o) => (
            <div key={o.label} role="radiogroup" aria-label={o.label} className="grid grid-cols-[4.75rem_1fr] items-center gap-2">
              <span className="font-figtree text-[11px] font-bold tracking-[.02em] text-snow/55">{o.label}</span>
              <div className="grid gap-1 rounded-full bg-black/25 p-1" style={{ gridTemplateColumns: `repeat(${o.choices.length}, minmax(0, 1fr))` }}>
                {o.choices.map((c) => {
                  const on = sel[o.label] === c;
                  return (
                    <label
                      key={c}
                      className={`relative cursor-pointer rounded-full px-1.5 py-1.5 text-center font-figtree text-[12.5px] font-semibold leading-tight transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-300 ${on ? "text-pine-950" : "text-snow/75 hover:text-snow"}`}
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        name={`${p.id}-${o.label}`}
                        checked={on}
                        onChange={() => setSel({ ...sel, [o.label]: c })}
                      />
                      {on && (
                        <motion.span
                          layoutId={`pill-${p.id}-${o.label}`}
                          className="absolute inset-0 rounded-full bg-gradient-to-b from-gold-200 to-gold-400"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative">{c}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}

          {grupos.map((g) => {
            const atuais = extras[g.key] || [];
            return (
              <div key={g.key} role="group" aria-label={g.unica ? `${g.label}: escolha uma` : g.label} className="grid grid-cols-[4.75rem_1fr] items-center gap-2">
                <span className="font-figtree text-[11px] font-bold leading-tight tracking-[.02em] text-snow/55">{g.label}</span>
                <div className="flex flex-wrap gap-1.5">
                  {g.choices.map((c) => {
                    const on = atuais.includes(c);
                    return (
                      <label
                        key={c}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-figtree text-[12.5px] font-semibold transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-300 ${on ? "border-transparent bg-gradient-to-b from-gold-200 to-gold-400 text-pine-950" : "border-dashed border-gold-300/50 bg-transparent text-gold-200 hover:bg-gold-300/10"}`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={on}
                          onChange={() => setExtras({ ...extras, [g.key]: alternar(g, atuais, c) })}
                        />
                        <span aria-hidden="true" className="font-bold">{on ? "✓" : "+"}</span>
                        {c}
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div role="group" aria-label="Quantidade" className="grid grid-cols-[4.75rem_1fr] items-center gap-2">
            <span className="font-figtree text-[11px] font-bold tracking-[.02em] text-snow/55">Quantidade</span>
            <div className="inline-flex w-fit items-center gap-1 rounded-full bg-black/25 p-1">
              <button type="button" aria-label={`Diminuir quantidade de ${p.name}`} disabled={qtd <= 1} onClick={() => setQtd(limitarQtd(qtd - 1))} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[.1] font-figtree text-lg font-bold text-gold-200 transition-colors hover:bg-gold-300/20 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-white/[.1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-300">−</button>
              <output aria-live="polite" className="w-8 text-center font-figtree text-[15px] font-bold tabular-nums text-snow">{qtd}</output>
              <button type="button" aria-label={`Aumentar quantidade de ${p.name}`} disabled={qtd >= QTD_MAX} onClick={() => setQtd(limitarQtd(qtd + 1))} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[.1] font-figtree text-lg font-bold text-gold-200 transition-colors hover:bg-gold-300/20 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-white/[.1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-300">+</button>
            </div>
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-white/10 pt-3">
          <div aria-live="polite">
            <small className="block font-figtree text-[11px] font-bold tracking-[.02em] text-snow/55">
              {qtd > 1 && price != null ? `Total (${qtd} × ${formatPrice(price)})` : "Valor"}
            </small>
            <strong className={`font-gloock font-normal ${price != null ? "gold-text text-[1.7rem] leading-none" : "text-[1.3rem] text-snow/80"}`}>
              {total != null ? formatPrice(total) : "Sob consulta"}
            </strong>
            {price != null && (
              <small className="block font-figtree text-[11.5px] font-semibold text-gold-200/80">{site.pagamento}</small>
            )}
          </div>
          <motion.button
            type="button"
            onClick={adicionar}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="cta-glow inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-5 py-3 font-figtree text-[14px] font-bold text-pine-950 shadow-[0_8px_24px_-10px_rgb(227_184_100/.7)] hover:from-gold-200 hover:to-gold-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300"
          >
            {added ? <>✓ Adicionado</> : <><CartIcon /> Adicionar</>}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

/* ───────── página ───────── */

/* ───────── contagem regressiva das encomendas ───────── */

const prazoMs = natal.prazoFim ? new Date(natal.prazoFim).getTime() : null;

// Milissegundos até o fim das encomendas. null antes de montar (evita erro de hidratação).
function useTimeLeft() {
  const [left, setLeft] = useState(null);
  useEffect(() => {
    if (prazoMs == null) return;
    const tick = () => setLeft(Math.max(0, prazoMs - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return left;
}

const pad = (n) => String(n).padStart(2, "0");

function Countdown({ left, className = "" }) {
  const t = left ?? 0;
  const parts = [
    [Math.floor(t / 86400000), "dias"],
    [Math.floor(t / 3600000) % 24, "horas"],
    [Math.floor(t / 60000) % 60, "min"],
    [Math.floor(t / 1000) % 60, "seg"],
  ];
  return (
    <div className={className}>
      <p className="prazo-blink mb-3 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-berry/70 bg-berry/20 px-3 py-1.5 font-figtree text-[12px] min-[360px]:px-3.5 min-[360px]:text-[13px] font-bold tracking-[.02em] text-snow">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-berry opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-berry" />
        </span>
        Encomendas até {natal.prazo}
      </p>
      <div className="flex gap-2 sm:gap-3" role="timer" aria-live="off" aria-label={`Faltam ${parts[0][0]} dias, ${parts[1][0]} horas e ${parts[2][0]} minutos para o fim das encomendas de Natal`}>
        {parts.map(([v, label]) => (
          <div key={label} className="min-w-[64px] rounded-2xl border border-gold-300/30 bg-white/[.07] px-3 py-2.5 text-center backdrop-blur-xl sm:min-w-[76px]">
            <span className="gold-text block font-gloock text-[clamp(1.6rem,4.5vw,2.2rem)] leading-none tabular-nums">
              {left == null ? "--" : pad(v)}
            </span>
            <span className="mt-1 block font-figtree text-[11px] font-bold tracking-[.02em] text-snow/60">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function NatalLanding() {
  const days = useDaysToChristmas();
  const left = useTimeLeft();
  const encerrado = left === 0;
  const hello = waLink(helloMsg);
  const cart = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const favoritas = byId(natal.favoritas);
  const destaques = byId(natal.destaques);
  const presentes = byId(natal.presentes);

  return (
    <div className="natal-page relative min-h-screen overflow-x-clip font-figtree">
      {/* fundo: brilhos verdes e dourados */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(60rem_40rem_at_80%_-10%,rgb(207_154_62/.18),transparent_60%),radial-gradient(50rem_40rem_at_0%_30%,rgb(28_85_58/.55),transparent_65%),radial-gradient(60rem_50rem_at_100%_100%,rgb(19_61_41/.7),transparent_60%)]" />
      <Snow />

      {/* topo */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-pine-950/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <a href="#" className="flex items-center gap-2 whitespace-nowrap font-gloock text-[1.2rem] text-snow no-underline sm:text-[1.35rem]">
            {site.name}
            <span className="rounded-full border border-gold-300/40 px-2 py-0.5 font-figtree text-[10px] font-bold tracking-[.02em] text-gold-300">Natal</span>
          </a>
          <nav className="flex items-center gap-2 md:gap-5">
            <a href="#ceia" className="hidden font-figtree text-sm font-semibold text-snow/80 no-underline hover:text-gold-300 sm:inline">Mesa de Natal</a>
            <a href="#presentes" className="hidden font-figtree text-sm font-semibold text-snow/80 no-underline hover:text-gold-300 sm:inline">Presentes</a>
            <a href={hello} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1.5 font-figtree text-sm font-semibold text-snow/80 no-underline hover:text-gold-300 sm:inline-flex">
              <WhatsIcon className="h-4 w-4" /> WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir carrinho, ${cart.count} ${cart.count === 1 ? "item" : "itens"}`}
              className="cta-glow relative inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-4 py-2 font-figtree text-[13px] font-bold text-pine-950 hover:from-gold-200 hover:to-gold-400"
            >
              <CartIcon className="h-4 w-4" /> Carrinho
              {cart.count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-berry px-1 font-figtree text-[11px] font-bold text-snow">
                  {cart.count}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      <main className="relative z-10">
        {/* ── hero ── */}
        <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 md:grid-cols-[1.05fr_.95fr] md:gap-8 md:px-6 md:pb-28 md:pt-20">
          <Float className="-left-6 top-4 hidden w-16 lg:block" duration={5} tilt={-12}>
            <Ornament tone="red" className="w-full" />
          </Float>
          <Float className="bottom-10 left-[38%] hidden w-14 md:block" duration={4.4} delay={0.8} tilt={8}>
            <Star className="w-full" />
          </Float>

          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.12 } } }}
            className="relative"
          >
            <motion.p variants={fadeUp} className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-white/[.06] px-3.5 py-1.5 font-figtree text-xs font-bold tracking-[.02em] text-gold-300 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-300 shadow-[0_0_10px_2px_rgb(240_212_143/.8)]" />
              {encerrado ? "Encomendas de Natal encerradas" : "Encomendas de Natal abertas"}
            </motion.p>
            <motion.h1 variants={fadeUp} className="font-gloock text-[clamp(2.6rem,6.4vw,4.9rem)] leading-[1.02] text-snow">
              O doce da sua ceia, <span className="gold-text">em camadas.</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-6 max-w-xl font-figtree text-[clamp(1.02rem,2.1vw,1.2rem)] leading-relaxed text-snow/75">
              Tortas, bombons abertos e taças para a mesa de Natal; além de biscoitos amanteigados para presentear. Escolha o tamanho, veja o valor e peça pelo WhatsApp.
            </motion.p>
            {prazoMs != null && !encerrado && (
              <motion.div variants={fadeUp}>
                <Countdown left={left} className="mt-8" />
              </motion.div>
            )}
            <motion.div variants={fadeUp} className="mt-9 flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row">
              <GoldButton href="#ceia" className="whitespace-nowrap">Escolher meu doce de Natal</GoldButton>
              <GlassButton href={hello} external className="whitespace-nowrap">
                <WhatsIcon /> Falar no WhatsApp
              </GlassButton>
            </motion.div>
          </motion.div>

          {/* foto em moldura de vidro, com enfeites flutuando em volta */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="relative mx-auto w-full max-w-[460px] px-6 sm:px-10"
          >
            <div className="absolute inset-6 -z-10 rounded-full bg-gold-400/25 blur-3xl" aria-hidden="true" />
            <div className="rotate-[2deg] rounded-[34px] border border-white/20 bg-white/[.08] p-3 shadow-[0_40px_80px_-30px_rgb(0_0_0/.9)] backdrop-blur-xl">
              <img
                src="/images/red-velvet.jpg"
                alt="Taça Red Velvet com morangos"
                className="aspect-[4/5] w-full rounded-[26px] object-cover"
              />
              <div className="absolute -bottom-5 left-1/2 w-[78%] -translate-x-1/2 rounded-2xl border border-white/20 bg-pine-900/70 px-4 py-3 text-center backdrop-blur-xl">
                <p className="font-gloock text-lg text-snow">Taça Red Velvet</p>
                <p className="font-figtree text-xs text-snow/65">Vermelha como o Natal pede</p>
              </div>
            </div>

            <Float className="-right-2 -top-8 w-24 sm:-right-6 sm:w-28" duration={4.2} tilt={10}>
              <Ornament tone="gold" className="w-full" />
            </Float>
            <Float className="-left-4 bottom-10 w-28 sm:-left-10 sm:w-36" duration={4.8} delay={0.4} tilt={-6}>
              <GiftBox className="w-full" />
            </Float>
            <Float className="-right-3 bottom-24 w-14 sm:-right-8 sm:w-16" duration={3.6} delay={1.1} tilt={14}>
              <CandyCane className="w-full" />
            </Float>
            <Float className="-left-2 top-10 w-14 sm:-left-8 sm:w-16" duration={5.2} delay={0.6} tilt={-10}>
              <Ornament tone="green" className="w-full" />
            </Float>
            <Float className="-top-12 left-1/3 w-12 sm:w-14" duration={3.8} delay={1.4}>
              <Star className="w-full" />
            </Float>
          </motion.div>
        </section>

        {/* ── selos ── */}
        <section className="mx-auto max-w-6xl px-4 md:px-6">
          <Reveal className="grid gap-3 rounded-[28px] border border-white/10 bg-white/[.05] p-3 backdrop-blur-xl sm:grid-cols-3">
            {[
              ["Feito por encomenda", "Preparado para a sua data"],
              ["Dois tamanhos", "6 a 8 ou 10 a 15 pessoas"],
              ["Pedido em 1 minuto", "O valor já vai na mensagem"],
            ].map(([t, s]) => (
              <div key={t} className="rounded-[20px] bg-white/[.04] px-5 py-4 text-center">
                <p className="font-gloock text-lg text-gold-200">{t}</p>
                <p className="font-figtree text-sm text-snow/60">{s}</p>
              </div>
            ))}
          </Reveal>
        </section>

        {/* ── favoritas: lado a lado ── */}
        {favoritas.length > 0 && (
          <section id="favoritas" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 pt-20 md:px-6 md:pt-28">
            <Float className="-top-2 left-2 hidden w-14 md:block" duration={4.6} tilt={-10}>
              <Star className="w-full" />
            </Float>
            <SectionHead
              eyebrow="Favoritas da casa"
              title={favoritas.map((p) => p.name).join(" e ")}
              text="Os nossos doces em destaque. Escolha o tamanho e encomende a sua para a ceia."
            />
            <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
              {favoritas.map((p, i) => (
                <ProductCard key={p.id} p={p} index={i} featured />
              ))}
            </div>
          </section>
        )}

        {natal.promo && (
          <section className="mx-auto mt-10 max-w-6xl px-4 md:px-6">
            <Reveal className="rounded-[28px] border border-gold-300/40 bg-gradient-to-r from-gold-500/20 to-gold-300/10 p-6 text-center backdrop-blur-xl">
              <p className="mb-1 font-figtree text-xs font-bold tracking-[.02em] text-gold-300">Especial de Natal</p>
              <p className="font-gloock text-2xl text-snow">{natal.promo}</p>
            </Reveal>
          </section>
        )}

        {/* ── mesa de natal ── */}
        <section id="ceia" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 md:px-6 md:py-28">
          <SectionHead
            eyebrow="Mesa de Natal"
            title="Para servir na ceia"
            text="Escolha o tamanho e a quantidade e toque em Adicionar. No carrinho, envie todos os doces de uma vez pelo nosso WhatsApp."
          />
          <div className="flex flex-wrap justify-center gap-6">
            {destaques.map((p, i) => (
              <ProductCard key={p.id} p={p} index={i} className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]" />
            ))}
          </div>
        </section>

        {/* ── presentes ── */}
        <section id="presentes" className="relative mx-auto max-w-6xl scroll-mt-24 px-4 pb-20 md:px-6 md:pb-28">
          <Float className="-top-6 right-4 hidden w-20 md:block" duration={4.6} tilt={8}>
            <GiftBox body="#1c553a" dark="#0a2418" light="#2f8a57" className="w-full" />
          </Float>
          <SectionHead
            eyebrow="Presentes"
            title="Biscoitos para presentear"
            text="Amanteigados em saquinho ou caixinha de 100g, com ou sem decoração. Uma lembrança para a família, os amigos e a equipe."
          />
          <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2">
            {presentes.map((p, i) => (
              <ProductCard key={p.id} p={p} index={i} />
            ))}
          </div>
        </section>

        {/* ── como encomendar ── */}
        <section className="mx-auto max-w-6xl px-4 pb-20 md:px-6 md:pb-28">
          <SectionHead eyebrow="Como encomendar" title="Três passos até a sua ceia" />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["1", "Escolha o doce", "Veja as camadas, o tamanho e o valor de cada um."],
              ["2", "Monte o seu carrinho", "Adicione quantos doces quiser e envie o pedido pelo WhatsApp."],
              ["3", "Combine a retirada", "Acertamos com você o dia e o horário."],
            ].map(([n, t, s], i) => (
              <Reveal key={n} delay={i * 0.08} className="rounded-[24px] border border-white/12 bg-white/[.05] p-6 backdrop-blur-xl">
                <span className="gold-text font-gloock text-5xl">{n}</span>
                <p className="mt-3 font-gloock text-xl text-snow">{t}</p>
                <p className="mt-1 font-figtree text-[15px] text-snow/65">{s}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── chamada final ── */}
        <section className="mx-auto max-w-6xl px-4 pb-28 md:px-6">
          <Reveal className="relative overflow-hidden rounded-[36px] border border-gold-300/25 bg-gradient-to-br from-pine-700/70 via-pine-800/60 to-pine-900/70 px-4 py-14 text-center sm:px-6 shadow-[0_40px_100px_-40px_rgb(0_0_0/.9)] backdrop-blur-xl md:px-16 md:py-20">
            <div aria-hidden="true" className="absolute -top-24 left-1/2 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-gold-400/20 blur-3xl" />
            <Float className="left-4 top-6 hidden w-12 sm:block md:left-12 md:w-16" duration={4.4} tilt={-10}>
              <Ornament tone="red" className="w-full" />
            </Float>
            <Float className="bottom-6 right-4 hidden w-16 sm:block md:right-14 md:w-24" duration={5} delay={0.5} tilt={6}>
              <GiftBox className="w-full" />
            </Float>

            {prazoMs != null && !encerrado && (
              <Countdown left={left} className="relative mb-8 flex flex-col items-center" />
            )}
            {(prazoMs == null || encerrado) && days != null && days > 0 && (
              <p className="relative mb-4 font-figtree text-sm font-bold tracking-[.02em] text-gold-300">
                {days === 1 ? "Falta 1 dia para o Natal" : `Faltam ${days} dias para o Natal`}
              </p>
            )}
            <h2 className="relative mx-auto max-w-2xl font-gloock text-[clamp(2rem,5vw,3.4rem)] leading-[1.05] text-snow">
              Garanta a sobremesa da sua ceia <span className="gold-text">com antecedência.</span>
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl font-figtree text-snow/70 md:text-lg">
              {encerrado
                ? "As encomendas de Natal foram encerradas. Obrigado a todos que pediram! Fale com a gente no WhatsApp para outras datas."
                : natal.prazo
                  ? `Encomendas de Natal até ${natal.prazo}. Tudo é feito por encomenda. Então, o quanto antes você pedir, melhor!`
                  : "Tudo é feito por encomenda. Então, o quanto antes você pedir, melhor!"}
            </p>
            <div className="relative mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <GoldButton href={hello} external className="whitespace-nowrap">
                <WhatsIcon /> Encomendar pelo WhatsApp
              </GoldButton>
              <GlassButton href="#ceia">Ver os doces de Natal</GlassButton>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/10 px-4 pb-28 pt-8 text-center md:pb-10">
        <p className="font-figtree text-sm text-snow/55" suppressHydrationWarning>
          © {new Date().getFullYear()} {site.name}. Todos os direitos reservados.
        </p>
      </footer>

      {/* barra fixa no celular */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-pine-950/75 p-3 backdrop-blur-xl md:hidden">
        {cart.count > 0 ? (
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="cta-glow flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-4 py-3.5 font-figtree text-[14px] font-bold text-pine-950 min-[360px]:text-[15px]"
          >
            <CartIcon /> Ver carrinho ({cart.count}) · {formatPrice(cart.total)}
          </button>
        ) : (
          <a
            href={hello}
            target="_blank"
            rel="noopener noreferrer"
            className="cta-glow flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-4 py-3.5 font-figtree text-[14px] font-bold text-pine-950 no-underline min-[360px]:text-[15px]"
          >
            <WhatsIcon /> Encomendar meu doce para o Natal
          </a>
        )}
      </div>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
