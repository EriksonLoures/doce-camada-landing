"use client";
// Carrinho compartilhado entre a página inicial, o /cardapio e o /natal.
// Fica salvo no navegador (localStorage), então não some ao recarregar a página.
import { useSyncExternalStore } from "react";
import { limitarQtd } from "../../data/site";

const KEY = "doce-camada-carrinho";
const EMPTY = [];
let items = EMPTY;
let loaded = false;
const listeners = new Set();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    if (Array.isArray(saved)) items = saved;
  } catch {}
}

function set(next) {
  items = next;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}

// Mesmo doce com as mesmas escolhas vira uma linha só (soma a quantidade).
const chave = (id, sel, extras) => JSON.stringify([id, sel, extras]);

export function useCart() {
  const list = useSyncExternalStore(subscribe, () => (load(), items), () => EMPTY);
  const count = list.reduce((n, i) => n + i.qtd, 0);
  const total = list.reduce((s, i) => s + (i.price ?? 0) * i.qtd, 0);
  const temSobConsulta = list.some((i) => i.price == null);

  const add = (p, sel, extras, price, qtd) => {
    const key = chave(p.id, sel, extras);
    const atual = items.find((i) => i.key === key);
    set(
      atual
        ? items.map((i) => (i.key === key ? { ...i, qtd: limitarQtd(i.qtd + qtd), price } : i))
        : [...items, { key, id: p.id, name: p.name, image: p.image, sel, extras, price, qtd }]
    );
  };
  const setQtd = (key, qtd) => set(items.map((i) => (i.key === key ? { ...i, qtd: limitarQtd(qtd) } : i)));
  const remove = (key) => set(items.filter((i) => i.key !== key));
  const clear = () => set(EMPTY);

  return { items: list, count, total, temSobConsulta, add, setQtd, remove, clear };
}
