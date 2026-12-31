# Simple Finance Dashboard - Frontend

Dashboard financeiro moderno e responsivo construído com Next.js, TypeScript e Tailwind CSS.

## 🌐 Live Demo

**👉 https://finance-dashboard-web-rho.vercel.app**

- **API (backend):** https://finance-dashboard-api-02m4.onrender.com — health check: https://finance-dashboard-api-02m4.onrender.com/health
- **Backend repository:** https://github.com/oalfredojr/finance-dashboard-api

> Deployed on Vercel (frontend) + Render (API) + Neon (PostgreSQL), all on free tiers. The API sleeps after inactivity, so the first request may take ~1 minute to wake up.

## 📋 Estrutura do Projeto

```
app/
├── analise/         # Gráficos e resumos por mês/ano
├── dashboard/       # Página principal do dashboard
├── login/           # Página de login
├── register/        # Página de registro
└── page.tsx         # Página raiz (redireciona baseado em autenticação)

components/
├── Sidebar.tsx      # Navegação lateral
├── Header.tsx       # Cabeçalho com controles
├── SummaryCard.tsx  # Cards de resumo (Ganhos, Gastos, etc)
├── TransactionsTable.tsx  # Tabela de transações
├── TransactionChart.tsx   # Gráfico de pizza
├── AuthShell.tsx / FormError.tsx / PasswordField.tsx
├── TransactionForm.tsx / DeleteTransactionDialog.tsx

lib/
├── api.ts           # Axios, interceptors, erros e validação de ?next=
├── csv.ts           # Exportação CSV de transações
├── finance.ts       # Datas, valores BRL e resumos (com testes)
├── hooks.ts         # Hooks customizados para API
└── types.ts         # Tipos TypeScript
```

## 🚀 Como Usar

### 1. Instalação

```bash
npm install
```

### 2. Variáveis de ambiente

Copie o exemplo para `.env.local` na raiz do frontend (o arquivo é ignorado pelo Git):
```bash
cp .env.example .env.local
```
O valor padrão já aponta para a API local: `NEXT_PUBLIC_API_URL=http://localhost:8080/api`. Em build de produção a variável é obrigatória — o build falha sem ela, para não publicar apontando para localhost. Requer Node >= 20.9.

### 3. Iniciar a API

Em outro terminal, na pasta do repositório `finance-dashboard-api`:

```bash
npm install
cp .env.example .env
```

Configure no `.env` da API os dados do PostgreSQL e um `JWT_SECRET` forte. Para desenvolvimento local, permita a origem do frontend:

```env
PORT=8080
CORS_ORIGINS=http://localhost:3000
```

Depois execute as migrações e inicie a API:

```bash
npm run migrations
npm run dev
```

A API oferece health check em `http://localhost:8080/health`.

### 4. Rodar o frontend

```bash
npm run dev
```

Acesse: http://localhost:3000. O backend precisa estar acessível pelo endereço configurado em `NEXT_PUBLIC_API_URL`.

### 5. Testes e build

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
npm start
```

## 🔗 Integração com API

O frontend usa JWT Bearer e consome as rotas de autenticação, usuários e transações do `finance-dashboard-api`. Em produção, configure `NEXT_PUBLIC_API_URL` para a URL HTTPS da API e inclua a origem HTTPS do frontend em `CORS_ORIGINS` no backend.

## 🎨 Design

Segue exatamente o protótipo Figma com:
- Tema escuro
- Layout com Sidebar
- Componentes reutilizáveis
- Responsivo

## 🚀 Deploy na Vercel

Pré-requisito: a API (`finance-dashboard-api`) já publicada e acessível por HTTPS.

1. Na [Vercel](https://vercel.com/new), clique em **Add New → Project** e importe este repositório (`finance-dashboard-web`). O preset **Next.js** é detectado automaticamente — não altere Build Command nem Output Directory.
2. Antes de clicar em **Deploy**, abra **Environment Variables** e cadastre:
   ```env
   NEXT_PUBLIC_API_URL=https://<api>/api
   ```
   Troque `<api>` pelo domínio público da API (com o sufixo `/api`, sem barra no final). Variáveis `NEXT_PUBLIC_*` são embutidas no build, então qualquer alteração exige um novo deploy.
3. Clique em **Deploy** e aguarde o build terminar. Anote a URL gerada (ex.: `https://finance-dashboard-web.vercel.app`).
4. Na API, inclua essa origem em `CORS_ORIGINS` e reinicie/republique o backend, senão o navegador bloqueia as chamadas:
   ```env
   CORS_ORIGINS=https://finance-dashboard-web.vercel.app
   ```
   Se usar domínio próprio ou mais de uma origem, separe por vírgula, sem barra no final.
5. Abra a URL da Vercel e teste login e listagem de transações. Se der erro de rede/CORS, confira `NEXT_PUBLIC_API_URL` no painel da Vercel (passo 2) e `CORS_ORIGINS` na API (passo 4).

Deploys seguintes são automáticos a cada push na branch `main`.

## 📝 TODO

- [x] Página de Análise
- [x] Criar, editar e excluir transações
- [x] Filtro por mês e ano
- [x] Exportar transações em CSV
- [ ] Busca e paginação na lista
- [ ] Relatórios por categoria
- [ ] Sessão com cookie HttpOnly e expiração visível
- [x] Página de transações com listagem e criação
