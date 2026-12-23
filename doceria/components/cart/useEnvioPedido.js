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
  { name: "cep", endereco: true, placeholder: "CEP", autoComplete: "postal-code", inputMode: "numeric", mascara: mascaraCep, valido: (v) => v.replace(/\D/g, "").length === 8, erro: "Escreva o CEP com 8 números." },
  { name: "rua", endereco: true, placeholder: "Rua ou avenida", autoComplete: "address-line1", erro: "Escreva a rua da entrega." },
  { name: "numero", endereco: true, placeholder: "Número", autoComplete: "off", inputMode: "numeric", meia: true, erro: "Escreva o número do endereço." },
  { name: "complemento", endereco: true, placeholder: "Complemento", autoComplete: "address-line2", meia: true, opcional: true },
  { name: "bairro", endereco: true, placeholder: "Bairro", autoComplete: "address-level3", meia: true, erro: "Escreva o bairro." },
  { name: "cidade", endereco: true, placeholder: "Cidade", autoComplete: "address-level2", meia: true, erro: "Escreva a cidade." },
];

const VAZIO = Object.fromEntries(CAMPOS.map((c) => [c.name, ""]));

// Datas em AAAA-MM-DD (formato do campo de data e da planilha).
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const dataMinima = () => { const d = new Date(); d.setDate(d.getDate() + 1); return iso(d); };
export const dataBR = (v) => v.split("-").reverse().join("/");
// Data sempre digitada como dd/mm/aaaa (o campo nativo muda de formato conforme o aparelho).
export const mascaraData = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};
// "dd/mm/aaaa" -> "aaaa-mm-dd", ou "" se a data não existe.
export const dataIso = (v) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
  if (!m) return "";
  const [, dd, mm, aa] = m;
  const d = new Date(Number(aa), Number(mm) - 1, Number(dd));
  if (d.getFullYear() !== Number(aa) || d.getMonth() !== Number(mm) - 1 || d.getDate() !== Number(dd)) return "";
  return `${aa}-${mm}-${dd}`;
};

// "R. Cristalina, 500 - Apto 2, Vale do Amanhecer, Igarapé, CEP 32620-000"
export const enderecoTexto = (c) =>
  `${c.rua}, ${c.numero}${c.complemento ? ` - ${c.complemento}` : ""}, ${c.bairro}, ${c.cidade}, CEP ${c.cep}`;

// Aviso que aparece abaixo da escolha entre entrega e retirada.
export const AVISO_TIPO = {
  entrega: "A entrega tem uma pequena taxa, que será informada no WhatsApp. Prefere economizar? A retirada no local é gratuita.",
  retirada: "📍 R. Girassol, 400, Vila das Flores, Betim.",
};

export function useEnvioPedido({ items, total, temSobConsulta, natal = false, reveillon = false, teste = false }) {
  const [dados, setDados] = useState(VAZIO);
  const [tipo, setTipoState] = useState(""); // "entrega" ou "retirada": nada vem marcado
  const [dataTexto, setDataTexto] = useState("");
  const data = dataIso(dataTexto);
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

  const [cepStatus, setCepStatus] = useState(""); // "", "buscando", "ok", "erro"

  // Busca rua, bairro e cidade pelo CEP (ViaCEP, grátis e sem chave).
  // O cliente pode corrigir depois; se falhar, preenche à mão.
  const buscarCep = async (cep) => {
    setCepStatus("buscando");
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 6000);
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: ctrl.signal });
      clearTimeout(t);
      const j = await r.json();
      if (!r.ok || j.erro) throw new Error("cep");
      setDados((d) => ({
        ...d,
        rua: j.logradouro || d.rua,
        bairro: j.bairro || d.bairro,
        cidade: j.localidade ? `${j.localidade}${j.uf ? ` - ${j.uf}` : ""}` : d.cidade,
      }));
      setCepStatus("ok");
      setTimeout(() => document.querySelector(`[data-campo="${j.logradouro ? "numero" : "rua"}"]`)?.focus(), 50);
    } catch {
      setCepStatus("erro");
    }
  };

  const mudar = (name, v) => {
    const campo = CAMPOS.find((c) => c.name === name);
    const valor = campo.mascara ? campo.mascara(v) : v;
    setDados((d) => ({ ...d, [name]: valor }));
    setErro("");
    if (name === "cep") {
      const digitos = valor.replace(/\D/g, "");
      if (digitos.length === 8 && digitos !== dados.cep.replace(/\D/g, "")) buscarCep(digitos);
      else if (digitos.length < 8) setCepStatus("");
    }
  };

  const cepAviso = {
    buscando: "Buscando o endereço…",
    ok: "Endereço encontrado. Confira e complete com o número.",
    erro: "Não encontramos esse CEP. Preencha o endereço abaixo.",
  }[cepStatus] || "Digite o CEP e o endereço é preenchido sozinho.";

  const avisar = (msg, campo) => {
    setErro(msg);
    document.querySelector(`[data-campo="${campo}"]`)?.focus();
  };

  const enviar = async (e) => {
    e?.preventDefault();
    if (enviando || items.length === 0) return;
    const cliente = Object.fromEntries(CAMPOS.map((c) => [c.name, dados[c.name].trim().replace(/\s+/g, " ")]));
    const pede = (c) => !c.endereco || tipo === "entrega";
    const faltando = (lista) => lista.find((c) => pede(c) && !c.opcional && (c.valido ? !c.valido(cliente[c.name]) : cliente[c.name].length < (c.name === "nome" ? 2 : 1)));
    const pessoais = faltando(CAMPOS.filter((c) => !c.endereco));
    if (pessoais) return avisar(pessoais.erro, pessoais.name);
    if (!tipo) return avisar("Escolha se é entrega ou retirada no local.", "tipo");
    const end = faltando(CAMPOS.filter((c) => c.endereco));
    if (end) return avisar(end.erro, end.name);
    const qual = tipo === "entrega" ? "da entrega" : "da retirada";
    if (!dataTexto) return avisar(`Escreva a data ${qual} (dd/mm/aaaa).`, "data");
    if (!data) return avisar(`Escreva a data ${qual} no formato dd/mm/aaaa, por exemplo 20/12/2026.`, "data");
    if (data < dataMinima()) return avisar(`A data ${qual} precisa ser a partir de amanhã.`, "data");
    setErro("");
    try { window.localStorage.setItem(KEY, JSON.stringify(cliente)); } catch {}
    const endereco = tipo === "entrega" ? enderecoTexto(cliente) : "Retirada no local";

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
    // No modo de teste, o pedido não entra na planilha.
    const id = teste ? null : await registrar({
      nome: cliente.nome,
      whatsapp: cliente.whatsapp,
      endereco,
      dataEntrega: data,
      itens: itensPlanilha(items),
      valor: total,
      total: formatPrice(total) + (temSobConsulta ? " + itens sob consulta" : ""),
    });
    setEnviando(false);
    setUltimoId(id);

    const url = waLink(pedidoCarrinho(items, { natal, reveillon, teste, id, cliente: { nome: cliente.nome, whatsapp: cliente.whatsapp, tipo, data: dataBR(data), endereco: tipo === "entrega" ? endereco : null } }));
    if (aba && !aba.closed) aba.location.href = url;
    else window.location.href = url;
  };

  return {
    dados, mudar, erro, enviando, ultimoId, enviar, cepAviso,
    tipo, setTipo: (v) => { setTipoState(v); setErro(""); },
    data, dataTexto, setData: (v) => { setDataTexto(mascaraData(v)); setErro(""); },
    dataMin: dataMinima(),
  };
}
