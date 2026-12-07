"use client";
// Envio do pedido do carrinho: registra na planilha Google, pega o ID (DC-0001)
// e abre o WhatsApp com o ID no topo da mensagem.
// Se a planilha falhar ou demorar, o WhatsApp abre do mesmo jeito, sem ID:
// o pedido nunca se perde.
import { useEffect, useState } from "react";
import { site, waLink, formatPrice, pedidoCarrinho, itensPlanilha } from "../../data/site";

const KEY = "doce-camada-cliente";
const ESPERA_MS = 5000;

// (31) 99251-6864 enquanto a pessoa digita.
export const mascaraTelefone = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

const telefoneValido = (v) => {
  const n = v.replace(/\D/g, "").length;
  return n === 10 || n === 11;
};

async function registrar(dados) {
  if (!site.planilha) return null;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ESPERA_MS);
  try {
    // text/plain evita a checagem prévia de CORS, que o Apps Script não responde.
    const r = await fetch(site.planilha, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(dados),
      signal: ctrl.signal,
    });
    const j = await r.json();
    return typeof j.id === "string" ? j.id : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

export function useEnvioPedido({ items, total, temSobConsulta, natal = false }) {
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [ultimoId, setUltimoId] = useState(null);

  // Lembra o nome e o telefone para a próxima encomenda.
  useEffect(() => {
    try {
      const c = JSON.parse(window.localStorage.getItem(KEY) || "{}");
      if (c.nome) setNome(c.nome);
      if (c.whatsapp) setWhatsapp(c.whatsapp);
    } catch {}
  }, []);

  const enviar = async (e) => {
    e?.preventDefault();
    if (enviando || items.length === 0) return;
    const cliente = { nome: nome.trim().replace(/\s+/g, " "), whatsapp: whatsapp.trim() };
    if (cliente.nome.length < 2) return setErro("Escreva seu nome para enviarmos o pedido.");
    if (!telefoneValido(cliente.whatsapp)) return setErro("Escreva seu WhatsApp com DDD, por exemplo (31) 99999-9999.");
    setErro("");
    try { window.localStorage.setItem(KEY, JSON.stringify(cliente)); } catch {}

    // No computador, abre a aba já no toque: depois da espera o navegador bloquearia.
    // No celular, fica na mesma aba e vai para o WhatsApp depois: uma aba nova
    // deixaria esta em segundo plano, e o celular pode pausar o envio à planilha.
    const celular = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.matchMedia("(pointer: coarse)").matches;
    const aba = celular ? null : window.open("", "_blank");
    if (aba) {
      try {
        aba.opener = null;
        aba.document.title = "Abrindo o WhatsApp…";
        aba.document.body.style.cssText = "font:16px system-ui,sans-serif;display:grid;place-content:center;height:100vh;margin:0;color:#444";
        aba.document.body.textContent = "Abrindo o WhatsApp…";
      } catch {}
    }

    setEnviando(true);
    const id = await registrar({
      nome: cliente.nome,
      whatsapp: cliente.whatsapp,
      itens: itensPlanilha(items),
      valor: total,
      total: formatPrice(total) + (temSobConsulta ? " + itens sob consulta" : ""),
    });
    setEnviando(false);
    setUltimoId(id);

    const url = waLink(pedidoCarrinho(items, { natal, id, cliente }));
    if (aba && !aba.closed) aba.location.href = url;
    else window.location.href = url;
  };

  return {
    nome,
    whatsapp,
    setNome: (v) => { setNome(v); setErro(""); },
    setWhatsapp: (v) => { setWhatsapp(mascaraTelefone(v)); setErro(""); },
    erro,
    enviando,
    ultimoId,
    enviar,
  };
}
