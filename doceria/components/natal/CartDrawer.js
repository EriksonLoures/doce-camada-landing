"use client";
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { site, formatPrice, products, detalhesItem, QTD_MAX } from "../../data/site";
import { useCart } from "../cart/useCart";
import { useEnvioPedido, CAMPOS, AVISO_TIPO } from "../cart/useEnvioPedido";

export function CartIcon({ className = "h-[18px] w-[18px]" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" />
      <circle cx="10" cy="20" r="1.3" />
      <circle cx="17" cy="20" r="1.3" />
    </svg>
  );
}

const qbtn =
  "flex cursor-pointer border-0 h-8 w-8 items-center justify-center rounded-full bg-white/[.1] font-figtree text-base font-bold text-gold-200 transition-colors hover:bg-gold-300/20 disabled:cursor-default disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-300";

const campo =
  "block w-full rounded-xl border border-solid border-white/15 bg-white/[.06] px-4 py-3.5 font-figtree text-[15px] text-snow placeholder:text-snow/40 focus:border-gold-300 focus:outline-none";

export default function CartDrawer({ open, onClose }) {
  const { items, count, total, temSobConsulta, setQtd, remove, clear } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const pedido = useEnvioPedido({ items, total, temSobConsulta, natal: true });

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Seu carrinho">
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-white/15 bg-pine-950/95 shadow-[0_0_80px_-20px_rgb(0_0_0/.9)] backdrop-blur-xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="flex items-center gap-2 font-gloock text-2xl text-snow">
                <CartIcon className="h-6 w-6 text-gold-300" /> Seu carrinho
              </h2>
              <button type="button" onClick={onClose} aria-label="Fechar carrinho" className="flex cursor-pointer border-0 bg-transparent h-9 w-9 items-center justify-center rounded-full text-2xl leading-none text-snow/70 hover:bg-white/10 hover:text-snow">
                ×
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
                <CartIcon className="h-12 w-12 text-gold-300/60" />
                <p className="font-gloock text-xl text-snow">Seu carrinho está vazio</p>
                <p className="font-figtree text-sm text-snow/60">Escolha os doces, a quantidade e toque em Adicionar.</p>
                <button type="button" onClick={onClose} className="mt-2 cursor-pointer rounded-full border border-solid border-white/20 bg-transparent px-5 py-2.5 font-figtree text-sm font-semibold text-snow hover:bg-white/10">
                  Ver os doces
                </button>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto">
                <ul className="m-0 list-none space-y-3 p-5">
                  {items.map((it) => {
                    const p = products.find((x) => x.id === it.id);
                    const det = p ? detalhesItem(p, it.sel, it.extras) : "";
                    return (
                      <li key={it.key} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[.05] p-3">
                        {it.image && <img src={it.image} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />}
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-gloock text-[1.05rem] leading-tight text-snow">{it.name}</p>
                            <button type="button" onClick={() => remove(it.key)} className="shrink-0 cursor-pointer border-0 bg-transparent p-0 font-figtree text-xs font-semibold text-snow/50 underline-offset-2 hover:text-gold-200 hover:underline">
                              Remover
                            </button>
                          </div>
                          {det && <p className="font-figtree text-[12.5px] leading-snug text-snow/60">{det}</p>}
                          <div className="mt-auto flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-1 rounded-full bg-black/25 p-0.5">
                              <button type="button" className={qbtn} aria-label={`Diminuir quantidade de ${it.name}`} disabled={it.qtd <= 1} onClick={() => setQtd(it.key, it.qtd - 1)}>−</button>
                              <output className="w-7 text-center font-figtree text-sm font-bold tabular-nums text-snow">{it.qtd}</output>
                              <button type="button" className={qbtn} aria-label={`Aumentar quantidade de ${it.name}`} disabled={it.qtd >= QTD_MAX} onClick={() => setQtd(it.key, it.qtd + 1)}>+</button>
                            </div>
                            <strong className="gold-text font-gloock text-lg font-normal">
                              {it.price != null ? formatPrice(it.price * it.qtd) : "Sob consulta"}
                            </strong>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="border-t border-white/10 p-5">
                  <div className="mb-4 flex items-end justify-between">
                    <div>
                      <small className="block font-figtree text-[11px] font-bold tracking-[.02em] text-snow/55">
                        Total ({count} {count === 1 ? "item" : "itens"})
                      </small>
                      {temSobConsulta && <small className="block font-figtree text-[11px] text-snow/50">Mais itens sob consulta</small>}
                    </div>
                    <div className="text-right">
                      <strong className="gold-text block font-gloock text-[2rem] font-normal leading-none">{formatPrice(total)}</strong>
                      <small className="mt-1 block font-figtree text-[11.5px] font-semibold text-gold-200/80">{site.pagamento}</small>
                    </div>
                  </div>
                  <form onSubmit={pedido.enviar} noValidate className="space-y-6">
                    <div>
                    <p className="mb-3 font-figtree text-[13px] text-snow/60">Para enviarmos o pedido, conte quem é você:</p>
                    <div className="grid grid-cols-2 gap-3">
                      {CAMPOS.filter((c) => !c.endereco).map((c) => (
                        <div key={c.name} className="col-span-2">
                          <input
                            type={c.type || "text"}
                            name={c.name}
                            data-campo={c.name}
                            inputMode={c.inputMode}
                            autoComplete={c.autoComplete}
                            placeholder={c.placeholder}
                            aria-label={c.placeholder}
                            value={pedido.dados[c.name]}
                            onChange={(e) => pedido.mudar(c.name, e.target.value)}
                            className={campo}
                          />
                        </div>
                      ))}
                    </div>
                    </div>
                    <fieldset className="mx-0 mt-0 mb-6 min-w-0 border-0 p-0">
                      <legend className="mb-3 p-0 font-figtree text-[13px] font-semibold text-snow/80">Como você quer receber?</legend>
                      <div className="grid grid-cols-2 gap-3">
                        {[["entrega", "Entrega"], ["retirada", "Retirada no local"]].map(([v, t], i) => (
                          <button
                            key={v}
                            type="button"
                            data-campo={i === 0 ? "tipo" : undefined}
                            aria-pressed={pedido.tipo === v}
                            onClick={() => pedido.setTipo(v)}
                            className={`cursor-pointer rounded-xl border border-solid px-3 py-3.5 font-figtree text-[14px] font-semibold transition-colors ${pedido.tipo === v ? "border-gold-300 bg-gold-300/15 text-gold-200" : "border-white/15 bg-white/[.06] text-snow/80 hover:bg-white/10"}`}
                          >
                            {pedido.tipo === v ? "✓ " : ""}{t}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    {pedido.tipo && (
                      <p className="mt-0 mb-6 rounded-xl border border-solid border-gold-300/25 bg-gold-300/10 px-4 py-3.5 font-figtree text-[13px] leading-relaxed text-snow/85">{AVISO_TIPO[pedido.tipo]}</p>
                    )}
                    {pedido.tipo === "entrega" && (
                      <div className="grid grid-cols-2 gap-3">
                        <p className="col-span-2 font-figtree text-[13px] font-semibold text-snow/80">Endereço de entrega</p>
                        {CAMPOS.filter((c) => c.endereco).map((c) => (
                          <div key={c.name} className={c.meia ? "col-span-1" : "col-span-2"}>
                            <input
                            type={c.type || "text"}
                            name={c.name}
                            data-campo={c.name}
                            inputMode={c.inputMode}
                            autoComplete={c.autoComplete}
                            placeholder={c.placeholder}
                            aria-label={c.placeholder}
                            value={pedido.dados[c.name]}
                            onChange={(e) => pedido.mudar(c.name, e.target.value)}
                            className={campo}
                          />
                            {c.name === "cep" && <span aria-live="polite" className="mt-2 block font-figtree text-[12px] text-snow/55">{pedido.cepAviso}</span>}
                          </div>
                        ))}
                      </div>
                    )}
                    {pedido.tipo && (
                      <label className="block">
                        <span className="mb-3 block font-figtree text-[13px] font-semibold text-snow/80">
                          {pedido.tipo === "entrega" ? "Data da entrega" : "Data da retirada"}
                        </span>
                        <input
                          type="text"
                          name="data"
                          data-campo="data"
                          inputMode="numeric"
                          placeholder="dd/mm/aaaa"
                          maxLength={10}
                          autoComplete="off"
                          value={pedido.dataTexto}
                          onChange={(e) => pedido.setData(e.target.value)}
                          className={campo}
                        />
                      </label>
                    )}
                    <div className="space-y-3">
                    {pedido.erro && <p role="alert" className="font-figtree text-[12.5px] font-semibold text-gold-200">{pedido.erro}</p>}
                    <p className="mt-0 mb-5 rounded-xl border border-solid border-gold-300/25 bg-gold-300/10 px-4 py-3.5 font-figtree text-[13px] leading-relaxed text-snow/85">
                      Ao tocar no botão abaixo, o WhatsApp abre com o seu pedido pronto. Toque em enviar no WhatsApp para confirmar a encomenda.
                    </p>
                    <button
                      type="submit"
                      disabled={pedido.enviando}
                      className="cta-glow flex w-full cursor-pointer border-0 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-6 py-3.5 font-figtree text-[15px] font-bold text-pine-950 hover:from-gold-200 hover:to-gold-400 disabled:cursor-wait disabled:opacity-70"
                    >
                      {pedido.enviando ? "Registrando o pedido…" : "Enviar pedido pelo WhatsApp"}
                    </button>
                    {pedido.ultimoId && !pedido.enviando && (
                      <p className="text-center font-figtree text-[12.5px] text-snow/60">Pedido {pedido.ultimoId} registrado. Só falta tocar em enviar no WhatsApp.</p>
                    )}
                    </div>
                  </form>
                  <button type="button" onClick={clear} className="mt-3 w-full cursor-pointer border-0 bg-transparent p-1 font-figtree text-xs font-semibold text-snow/50 hover:text-snow">
                    Esvaziar carrinho
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
