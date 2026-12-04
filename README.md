# Doce Camada — Landing Page

Landing page de encomendas para doceria artesanal, construída com **Next.js 15 + React 19**.

## Como rodar localmente

```bash
cd doceria
npm install
cp .env.example .env.local
# edite .env.local com seu número de WhatsApp
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Configuração

Edite `doceria/data/site.js` para alterar o nome da doceria, o número do WhatsApp (campo `whatsapp`, só dígitos com DDI 55, ex.: 5531992516864) e os produtos do cardápio.
