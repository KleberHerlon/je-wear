# JE WEAR — E-commerce & Painel Administrativo

Plataforma completa de e-commerce de vestuário e acessórios urban streetwear, com
vitrine pública de alta conversão e painel administrativo completo.

## Stack

- **Next.js 14** (App Router) + TypeScript + Tailwind CSS + Lucide React
- **Prisma ORM** + SQLite (pronto para PostgreSQL/Supabase trocando `DATABASE_URL`)
- **Autenticação** nativa com JWT (jose) + cookies HttpOnly + bcrypt
- **Validação** com Zod em todas as APIs
- **Gráficos** Recharts + notificações Sonner

## Acesso

- **Loja:** http://localhost:3000
- **Admin:** http://localhost:3000/admin
- **Login:** `admin@jewear.com.br` / `AdminJeWear2026!`

## Rodando localmente

```bash
npm install            # instala dependências (roda prisma generate automaticamente)
npx prisma migrate dev --name init   # cria o banco e aplica migrações
npx prisma db seed     # popula produtos, pedidos e financeiro
npm run dev            # inicia em http://localhost:3000
```

Ou, para produção:

```bash
npm run build && npm run start
```

## Estrutura

```
je-wear/
├── prisma/
│   ├── schema.prisma          # Models: User, Product, ProductVariant, Order, OrderItem,
│   │                          #        FinancialTransaction, FiscalConfig, Activity, StockMovement
│   └── seed.ts                # Admin + 8 produtos + 6 pedidos + financeiro
├── src/
│   ├── app/
│   │   ├── (store)/           # Vitrine pública
│   │   │   ├── page.tsx               # Home
│   │   │   ├── produtos/              # Catálogo com filtros
│   │   │   ├── produtos/[slug]/       # Detalhe do produto
│   │   │   ├── checkout/              # One-Step Checkout
│   │   │   ├── checkout/sucesso/[id]/ # Confirmação
│   │   │   └── login/
│   │   ├── admin/             # Painel administrativo (protegido)
│   │   │   ├── page.tsx               # Dashboard (KPIs + gráfico + pedidos)
│   │   │   ├── produtos/              # CRUD + variações/SKUs + estoque
│   │   │   ├── pedidos/               # Lista + detalhe + status + NF-e
│   │   │   ├── financeiro/            # Fluxo de caixa + CSV
│   │   │   └── fiscal/                # Dados da empresa + tributário
│   │   └── api/               # Rotas de API (Zod + JWT)
│   ├── components/            # UI (Header, CartDrawer, ProductCard, admin...)
│   ├── lib/                   # prisma, auth (JWT), utils, validators, cart
│   └── services/              # orderService, fiscalService (NF-e desacoplada)
└── .env                       # DATABASE_URL + AUTH_SECRET
```

## Migrando para PostgreSQL/Supabase

Basta trocar a `DATABASE_URL` no `.env`:

```env
DATABASE_URL="postgresql://user:password@host:5432/je_wear?schema=public"
```

Depois rode `npx prisma migrate dev`.

## Deploy

> ⚠️ **GitHub Pages não suporta esta aplicação.** O GitHub Pages é hospedagem
> **estática** e este projeto é full-stack (API routes, Prisma, banco de dados,
> autenticação). Para publicar, use uma plataforma que execute Node.js:

- **Vercel** (recomendado): importe o repositório e defina `DATABASE_URL`
  (Postgres/Supabase) e `AUTH_SECRET`.
- **Railway / Render / Fly.io**: deploy do mesmo código com `npm run build && npm start`.

O repositório pode ser hospedado normalmente no GitHub (git push), apenas o
hosting da aplicação precisa de um serviço com servidor Node.js.

## Módulo Fiscal

O espelho de NF-e está desacoplado em `src/services/fiscalService.ts`, pronto para
integração com APIs reais (FocusNFe, Bling, Tiny) — implemente os adapters mantendo
a mesma assinatura de `generateInvoice`.
