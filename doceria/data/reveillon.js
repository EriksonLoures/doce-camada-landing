// Página de Réveillon (/reveillon). Edite aqui os textos que dependem da doceria.
// Os produtos e preços vêm de data/site.js.
export const reveillon = {
  // Modo de teste: mostra a faixa no topo, marca a mensagem do WhatsApp como
  // teste e não grava nada na planilha de pedidos. Troque para false ao publicar.
  teste: true,

  ano: 2027,
  // Virada do ano no horário de Brasília. A contagem termina aqui.
  virada: "2027-01-01T00:00:00-03:00",

  // A confirmar: último dia para encomendar. Ex.: "29 de dezembro". null não mostra nada.
  prazo: null,
  // A confirmar: promoção de Réveillon. null não mostra nada.
  promo: null,

  // Doces da ceia, na ordem. Os dois primeiros aparecem maiores.
  doces: ["red-velvet", "bombom-morango", "banoffee", "bombom-uva", "morangoffe"],

  // Biscoitos da seção de lembrancinhas. A foto do biscoito de doce de leite é
  // de Natal, por isso a seção usa uma foto só, a do tradicional.
  lembrancas: ["biscoito-tradicional", "biscoito-doce-de-leite"],
};
