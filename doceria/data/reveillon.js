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

  // Cada doce com a cor e o pedido que ela representa na virada.
  pedidos: [
    { id: "red-velvet", cor: "Vermelho", pedido: "Paixão", fundo: "#a8132f", tinta: "#ffffff", texto: "Bolo red velvet, geleia de frutas vermelhas e morangos por cima." },
    { id: "bombom-morango", cor: "Rosa", pedido: "Amor", fundo: "#f6a5b5", tinta: "#3d0a18", texto: "Morangos em volta da taça e duas mousses de chocolate." },
    { id: "banoffee", cor: "Amarelo", pedido: "Prosperidade", fundo: "#f6c445", tinta: "#3a2503", texto: "Banana, creme de doce de leite e chantilly, para o ano render." },
    { id: "bombom-uva", cor: "Verde", pedido: "Sorte e esperança", fundo: "#a9c24a", tinta: "#1f2a05", texto: "As uvas da meia-noite, agora com mousse de chocolate e brownie." },
    { id: "morangoffe", cor: "Branco", pedido: "Paz", fundo: "#ffffff", tinta: "#16204f", texto: "Chantilly branquinho, morango e creme de doce de leite." },
  ],

  // Biscoitos da seção de lembrancinhas. A foto do biscoito de doce de leite é
  // de Natal, por isso a seção usa uma foto só, a do tradicional.
  lembrancas: ["biscoito-tradicional", "biscoito-doce-de-leite"],
};
