// Página de Natal (/natal). Edite aqui os textos que dependem da doceria.
// Os produtos e preços vêm de data/site.js.
import { favoritas } from "./site";

export const natal = {
  // SUPOSIÇÃO a confirmar: último dia para encomendar. Ex.: "20 de dezembro".
  // Deixe null para não mostrar data.
  prazo: null,

  // SUPOSIÇÃO a confirmar: promoção de Natal. Ex.: "Na compra de uma torta média, ganhe uma caixinha de biscoitos".
  // Deixe null para não mostrar.
  promo: null,

  // Doces em destaque, lado a lado, logo abaixo do topo (definidos em data/site.js).
  favoritas,

  // Doces da seção "Mesa de Natal", na ordem.
  destaques: ["red-velvet", "bombom-morango", "bombom-uva"],

  // Biscoitos da seção "Presentes".
  presentes: ["biscoito-tradicional", "biscoito-doce-de-leite"],
};
