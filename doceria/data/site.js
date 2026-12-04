// Edite aqui: nome, WhatsApp e cardápio.
export const site = {
  name: "Doce Camada",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "",
  instagram: "",
};

if (!site.whatsapp) {
  console.warn(
    "[Doce Camada] NEXT_PUBLIC_WHATSAPP não definido. Configure o número em .env.local (local) ou nas variáveis de ambiente da hospedagem."
  );
}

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

// Texto do pedido para o WhatsApp: opções escolhidas, camadas e valor.
export const pedidoTexto = (intro, product, sel, camadas, price) => {
  const linhas = [`${intro}: ${product.name}`];
  product.options.forEach((o) => linhas.push(`${o.label}: ${sel[o.label]}`));
  if (product.montagem) {
    linhas.push(`Camadas: ${camadas.join(", ")}`);
    const sem = product.montagem.choices.filter((c) => !camadas.includes(c));
    if (sem.length) linhas.push(`Sem: ${sem.join(", ")}`);
  }
  if (price != null) linhas.push(`Valor: ${formatPrice(price)}`);
  return linhas.join("\n");
};

// Marca ou desmarca uma camada, sem deixar a torta sem nenhuma.
export const alternarCamada = (product, camadas, c) => {
  if (camadas.includes(c)) return camadas.length > 1 ? camadas.filter((x) => x !== c) : camadas;
  return product.montagem.choices.filter((x) => x === c || camadas.includes(x));
};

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
      { label: "Para decorar", choices: ["Canela", "Cacau"] },
    ],
  },
  {
    id: "morangoffe",
    category: "tortas",
    name: "Torta Morangoffe",
    image: "/images/morangoffe.jpg",
    layers: [],
    prices: porTamanho(118, 205),
    options: [
      tamanho,
      { label: "Para decorar", choices: ["Canela", "Cacau"] },
    ],
    // O cliente marca ou desmarca as camadas. Todas vêm marcadas e o preço não muda.
    montagem: {
      label: "Monte a sua",
      choices: ["Chantilly", "Creme de doce de leite", "Morango", "Crocante de biscoito Tostines"],
    },
  },
  {
    id: "bombom-morango",
    category: "tortas",
    name: "Bombom aberto de morango",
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
    name: "Bombom aberto de uva",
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
