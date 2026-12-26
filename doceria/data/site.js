// Edite aqui: nome, WhatsApp e cardápio.
export const site = {
  name: "Doce Camada",
  // WhatsApp da loja: (31) 99251-6864, com DDI 55, só dígitos.
  whatsapp: "5531992516864",
  instagram: "",
  // Aviso mostrado junto aos valores (cards, carrinho e mensagem do WhatsApp).
  pagamento: "No dinheiro ou Pix",
  // Planilha Google "Pedidos Doce Camada" (Apps Script implantado como app da Web).
  // Cada pedido enviado pelo carrinho vira uma linha e volta com um ID (DC-0001).
  planilha: "https://script.google.com/macros/s/AKfycbzMPGMCejbbl-6NlSqKX5kJlPnaIpXHa8Aws-f7j7DIy58lAMhtfiXfP_mXvf60g1a25w/exec",
};

export const waLink = (text) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

const PEQUENA = "6 a 8 pessoas";
const MEDIA = "10 a 15 pessoas";

const tamanho = {
  label: "Tamanho",
  choices: [PEQUENA, MEDIA],
};

// Preço por tamanho (em reais).
const porTamanho = (pequena, media) => [
  { when: { Tamanho: PEQUENA }, value: pequena },
  { when: { Tamanho: MEDIA }, value: media },
];

// Preço dos biscoitos: muda com a decoração e a embalagem.
const biscoito = ({ saquinho, caixinha, saquinhoDecorado, caixinhaDecorado }) => [
  { when: { "Decoração": "Sem decoração", Embalagem: "Saquinho 100g" }, value: saquinho },
  { when: { "Decoração": "Sem decoração", Embalagem: "Caixinha 100g" }, value: caixinha },
  { when: { "Decoração": "Com decoração", Embalagem: "Saquinho 100g" }, value: saquinhoDecorado },
  { when: { "Decoração": "Com decoração", Embalagem: "Caixinha 100g" }, value: caixinhaDecorado },
];

// Devolve o preço da opção escolhida, ou null se não houver preço definido.
export const priceFor = (product, sel) => {
  const rule = (product.prices || []).find((r) =>
    Object.entries(r.when).every(([k, v]) => sel[k] === v)
  );
  return rule && rule.value != null ? rule.value : null;
};

// Escolhas que o cliente adiciona tocando: nada vem marcado.
// São as opções com `livre: true` (escolhe uma) e a `montagem` (escolhe várias).
export const gruposLivres = (product) => [
  ...product.options
    .filter((o) => o.livre)
    .map((o) => ({ key: o.label, label: o.label, msg: o.label, choices: o.choices, unica: true })),
  ...(product.montagem
    ? [{ key: "montagem", label: product.montagem.label, msg: "Camadas", choices: product.montagem.choices }]
    : []),
];

// Adiciona ou tira um item do grupo, mantendo a ordem do cardápio.
export const alternar = (grupo, atuais, c) => {
  if (atuais.includes(c)) return atuais.filter((x) => x !== c);
  if (grupo.unica) return [c];
  return grupo.choices.filter((x) => x === c || atuais.includes(x));
};

// Texto do pedido para o WhatsApp: opções escolhidas, adicionais e valor.
// Quantidade escolhida no card: de 1 a QTD_MAX.
export const QTD_MAX = 20;
export const limitarQtd = (n) => Math.min(QTD_MAX, Math.max(1, n));

export const pedidoTexto = (intro, product, sel, extras, price, qtd = 1) => {
  const linhas = [`${intro}: ${product.name}`];
  product.options
    .filter((o) => !o.livre)
    .forEach((o) => linhas.push(`${o.label}: ${sel[o.label]}`));
  gruposLivres(product).forEach((g) => {
    const itens = extras[g.key] || [];
    linhas.push(`${g.msg}: ${itens.length ? itens.join(", ") : g.unica ? "não escolhido" : "nenhuma escolhida"}`);
  });
  linhas.push(`Quantidade: ${qtd}`);
  if (price != null) {
    if (qtd > 1) linhas.push(`Valor unitário: ${formatPrice(price)}`);
    linhas.push(`Total: ${formatPrice(price * qtd)}`);
  }
  return linhas.join("\n");
};

// Detalhes de um item (tamanho, embalagem, adicionais) numa linha curta.
export const detalhesItem = (product, sel, extras) => {
  const partes = product.options.filter((o) => !o.livre).map((o) => sel[o.label]);
  gruposLivres(product).forEach((g) => {
    const itens = (extras && extras[g.key]) || [];
    if (itens.length) partes.push(`${g.msg}: ${itens.join(", ")}`);
  });
  return partes.filter(Boolean).join(" · ");
};

// Mensagem única do carrinho para o WhatsApp, fácil de ler para quem recebe.
// No WhatsApp, *texto* fica em negrito.
export const pedidoCarrinho = (itens, { natal = false, id = null, cliente = null } = {}) => {
  const linhas = [];
  if (id) linhas.push(`*Pedido ${id}*`, "");
  linhas.push(
    natal ? "Olá, Doce Camada! 🎄" : "Olá, Doce Camada!",
    natal ? "Gostaria de fazer esta encomenda de Natal:" : "Gostaria de fazer esta encomenda:",
    ""
  );
  if (cliente) {
    linhas.push(`Nome: ${cliente.nome}`, `WhatsApp: ${cliente.whatsapp}`);
    if (cliente.tipo === "retirada") linhas.push(`Retirada no local em ${cliente.data}`);
    if (cliente.tipo === "entrega") linhas.push(`Entrega em ${cliente.data}`);
    if (cliente.endereco) linhas.push(`Endereço de entrega: ${cliente.endereco}`);
    linhas.push("");
  }
  let total = 0;
  let sobConsulta = false;
  let qtdTotal = 0;
  itens.forEach((it, n) => {
    const p = products.find((x) => x.id === it.id);
    linhas.push(`*${n + 1}. ${it.name}*`);
    if (p) {
      p.options.filter((o) => !o.livre).forEach((o) => {
        if (it.sel[o.label]) linhas.push(`• ${o.label}: ${it.sel[o.label]}`);
      });
      gruposLivres(p).forEach((g) => {
        const esc = (it.extras && it.extras[g.key]) || [];
        if (esc.length) linhas.push(`• ${g.msg}: ${esc.join(", ")}`);
      });
    }
    linhas.push(`• Quantidade: ${it.qtd}`);
    if (it.price != null) {
      const sub = it.price * it.qtd;
      linhas.push(`• Valor: ${it.qtd > 1 ? `${it.qtd} × ${formatPrice(it.price)} = ` : ""}*${formatPrice(sub)}*`);
      total += sub;
    } else {
      linhas.push("• Valor: sob consulta");
      sobConsulta = true;
    }
    qtdTotal += it.qtd;
    linhas.push("");
  });
  linhas.push("━━━━━━━━━━━━");
  linhas.push(`*Total do pedido: ${formatPrice(total)}*`);
  linhas.push(`${qtdTotal} ${qtdTotal === 1 ? "item" : "itens"}${sobConsulta ? ", com itens sob consulta" : ""}`);
  linhas.push(`_Valores ${site.pagamento.charAt(0).toLowerCase()}${site.pagamento.slice(1)}_`);
  linhas.push("");
  linhas.push(
    cliente && cliente.data
      ? "Podem me confirmar a disponibilidade para essa data? Obrigado!"
      : "Podem me confirmar a disponibilidade e a data de retirada? Obrigado!"
  );
  return linhas.join("\n");
};

// Itens do carrinho no formato da planilha de pedidos:
// "4 un. Nome", uma linha por opção, "Valor: R$ x" (unitário), itens separados por "; ".
export const itensPlanilha = (itens) =>
  itens
    .map((it) => {
      const p = products.find((x) => x.id === it.id);
      const linhas = [`${it.qtd > 1 ? `${it.qtd} un. ` : ""}${it.name}`];
      if (p) {
        p.options.filter((o) => !o.livre).forEach((o) => {
          if (it.sel[o.label]) linhas.push(`${o.label}: ${it.sel[o.label]}`);
        });
        gruposLivres(p).forEach((g) => {
          const esc = (it.extras && it.extras[g.key]) || [];
          if (esc.length) linhas.push(`${g.msg}: ${esc.join(", ")}`);
        });
      }
      linhas.push(`Valor: ${it.price != null ? formatPrice(it.price) : "sob consulta"}`);
      return linhas.join("\n");
    })
    .join("; ");

export const formatPrice = (v) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Doces em destaque, lado a lado, no topo da página inicial e do cardápio.
export const favoritas = ["red-velvet", "bombom-morango"];

// Seções do cardápio, na ordem em que aparecem.
export const categories = [
  { id: "tortas", title: "Tortas e taças", note: "Dois tamanhos: 6 a 8 pessoas ou 10 a 15 pessoas." },
  { id: "biscoitos", title: "Biscoitos amanteigados", note: "Em saquinho ou caixinha de 100g." },
];

export const products = [
  {
    id: "banoffee",
    category: "tortas",
    name: "Torta Banoffee",
    image: "/images/banoffee.jpg",
    layers: [
      "Canela ou cacau para decorar",
      "Chantilly",
      "Banana",
      "Creme de doce de leite",
      "Crocante de biscoito Tostines",
    ],
    prices: porTamanho(110, 198),
    options: [
      tamanho,
      { label: "Para decorar", choices: ["Canela", "Cacau"], livre: true },
    ],
  },
  {
    id: "morangoffe",
    category: "tortas",
    name: "Torta Morangoffe",
    image: "/images/morangoffe.jpg",
    layers: [
      "Canela ou cacau para decorar",
      "Chantilly",
      "Creme de doce de leite",
      "Morango",
      "Crocante de biscoito Tostines",
    ],
    prices: porTamanho(118, 205),
    options: [
      tamanho,
      { label: "Para decorar", choices: ["Canela", "Cacau"], livre: true },
    ],
  },
  {
    id: "bombom-morango",
    category: "tortas",
    name: "Bombom Aberto de Morango",
    image: "/images/bombom-morango.jpg",
    layers: [
      "Morangos",
      "Mousse de chocolate ao leite",
      "Mousse de chocolate branco",
      "Pedaços de brownie",
    ],
    prices: porTamanho(115, 195),
    options: [tamanho],
  },
  {
    id: "bombom-uva",
    category: "tortas",
    name: "Bombom Aberto de Uva",
    image: "/images/bombom-uva.jpg",
    layers: [
      "Uvas",
      "Mousse de chocolate ao leite",
      "Mousse de chocolate branco",
      "Pedaços de brownie",
    ],
    prices: porTamanho(115, 195),
    options: [tamanho],
  },
  {
    id: "red-velvet",
    category: "tortas",
    name: "Taça Red Velvet",
    image: "/images/red-velvet.jpg",
    layers: [
      "Morangos para decorar",
      "Bolo red velvet",
      "Mousse de leite Ninho",
      "Geleia de frutas vermelhas",
    ],
    prices: porTamanho(130, 220),
    options: [tamanho],
  },
  {
    id: "biscoito-tradicional",
    category: "biscoitos",
    name: "Biscoito Amanteigado Tradicional",
    image: "/images/biscoito-tradicional.jpg",
    layers: ["Manteiga de qualidade", "Massa amanteigada artesanal", "Embalados em saquinho ou caixinha de 100g"],
    prices: biscoito({ saquinho: 10, caixinha: 13, saquinhoDecorado: 13.5, caixinhaDecorado: 16.5 }),
    options: [
      { label: "Canela", choices: ["Sem canela", "Com canela"] },
      { label: "Decoração", choices: ["Sem decoração", "Com decoração"] },
      { label: "Embalagem", choices: ["Saquinho 100g", "Caixinha 100g"] },
    ],
  },
  {
    id: "biscoito-doce-de-leite",
    category: "biscoitos",
    name: "Biscoito Amanteigado de Doce de Leite",
    image: "/images/biscoito-decorado.jpg",
    layers: ["Recheio de doce de leite", "Massa amanteigada artesanal", "Embalados em saquinho ou caixinha de 100g"],
    // Mesmo preço do biscoito tradicional.
    prices: biscoito({ saquinho: 10, caixinha: 13, saquinhoDecorado: 13.5, caixinhaDecorado: 16.5 }),
    options: [
      { label: "Canela", choices: ["Sem canela", "Com canela"] },
      { label: "Decoração", choices: ["Sem decoração", "Com decoração"] },
      { label: "Embalagem", choices: ["Saquinho 100g", "Caixinha 100g"] },
    ],
  },
];
