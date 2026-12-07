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

// CEP 00000-000 enquanto a pessoa digita.
const mascaraCep = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

// Campos do carrinho, na ordem da tela. `meia` = metade da largura, lado a lado.
export const CAMPOS = [
  { name: "nome", placeholder: "Seu nome", autoComplete: "name", erro: "Escreva seu nome." },
  { name: "whatsapp", placeholder: "Seu WhatsApp com DDD", autoComplete: "tel-national", type: "tel", inputMode: "tel", mascara: mascaraTelefone, valido: telefoneValido, erro: "Escreva seu WhatsApp com DDD, por exemplo (31) 99999-9999." },
  { name: "rua", placeholder: "Rua ou avenida", autoComplete: "address-line1", grupo: "Endereço de entrega", erro: "Escreva a rua da entrega." },
  { name: "numero", placeholder: "Número", autoComplete: "off", inputMode: "numeric", meia: true, erro: "Escreva o número do endereço." },
  { name: "complemento", placeholder: "Complemento (opcional)", autoComplete: "address-line2", meia: true, opcional: true },
  { name: "bairro", placeholder: "Bairro", autoComplete: "address-level3", meia: true, erro: "Escreva o bairro." },
  { name: "cidade", placeholder: "Cidade", autoComplete: "address-level2", meia: true, erro: "Escreva a cidade." },
  { name: "cep", placeholder: "CEP", autoComplete: "postal-code", inputMode: "numeric", mascara: mascaraCep, valido: (v) => v.replace(/\D/g, "").length === 8, erro: "Escreva o CEP com 8 números." },
];

const VAZIO = Object.fromEntries(CAMPOS.map((c) => [c.name, ""]));

// "R. Cristalina, 500 - Apto 2, Vale do Amanhecer, Igarapé, CEP 32620-000"
export const enderecoTexto = (c) =>
  `${c.rua}, ${c.numero}${c.complemento ? ` - ${c.complemento}` : ""}, ${c.bairro}, ${c.cidade}, CEP ${c.cep}`;

export function useEnvioPedido({ items, total, temSobConsulta, natal = false }) {
  const [dados, setDados] = useState(VAZIO);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [ultimoId, setUltimoId] = useState(null);

  // Lembra nome, telefone e endereço para a próxima encomenda.
  useEffect(() => {
    try {
      const c = JSON.parse(window.localStorage.getItem(KEY) || "{}");
      setDados((d) => ({ ...d, ...Object.fromEntries(CAMPOS.filter((f) => typeof c[f.name] === "string").map((f) => [f.name, c[f.name]])) }));
    } catch {}
  }, []);

  const mudar = (name, v) => {
    const campo = CAMPOS.find((c) => c.name === name);
    setDados((d) => ({ ...d, [name]: campo.mascara ? campo.mascara(v) : v }));
    setErro("");
  };

  const enviar = async (e) => {
    e?.preventDefault();
    if (enviando || items.length === 0) return;
    const cliente = Object.fromEntries(CAMPOS.map((c) => [c.name, dados[c.name].trim().replace(/\s+/g, " ")]));
    const faltando = CAMPOS.find((c) => !c.opcional && (c.valido ? !c.valido(cliente[c.name]) : cliente[c.name].length < (c.name === "nome" ? 2 : 1)));
    if (faltando) {
      setErro(faltando.erro);
      document.querySelector(`[data-campo="${faltando.name}"]`)?.focus();
      return;
    }
    setErro("");
    try { window.localStorage.setItem(KEY, JSON.stringify(cliente)); } catch {}
    const endereco = enderecoTexto(cliente);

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
      endereco,
      itens: itensPlanilha(items),
      valor: total,
      total: formatPrice(total) + (temSobConsulta ? " + itens sob consulta" : ""),
    });
    setEnviando(false);
    setUltimoId(id);

    const url = waLink(pedidoCarrinho(items, { natal, id, cliente: { nome: cliente.nome, whatsapp: cliente.whatsapp, endereco } }));
    if (aba && !aba.closed) aba.location.href = url;
    else window.location.href = url;
  };

  return { dados, mudar, erro, enviando, ultimoId, enviar };
}
