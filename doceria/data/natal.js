// Página de Natal (/natal). Edite aqui os textos que dependem da doceria.
// Os produtos e preços vêm de data/site.js.
import { favoritas } from "./site";

export const natal = {
  // Último dia para encomendar (texto que aparece na página).
  // Deixe null para não mostrar data nem contagem.
  prazo: "18 de dezembro",

  // Fim exato das encomendas, no horário de Brasília (-03:00).
  // A contagem regressiva da página termina aqui; depois disso a página avisa que encerrou.
  prazoFim: "2026-12-18T23:59:59-03:00",

  // SUPOSIÇÃO a confirmar: promoção de Natal. Ex.: "Na compra de uma torta média, ganhe uma caixinha de biscoitos".
  // Deixe null para não mostrar.
  promo: null,

  // Doces em destaque, lado a lado, logo abaixo do topo (definidos em data/site.js).
  favoritas,

  // Doces da seção "Mesa de Natal", na ordem.
  destaques: ["banoffee", "morangoffe", "bombom-uva"],

  // Biscoitos da seção "Presentes".
  presentes: ["biscoito-tradicional", "biscoito-doce-de-leite"],
};
