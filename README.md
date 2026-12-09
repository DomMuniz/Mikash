# Mikash

**Controle financeiro pessoal, simples e organizado.**

O **Mikash** é uma aplicação web de gestão financeira pessoal, desenvolvida com o objetivo de facilitar o acompanhamento de receitas, despesas, contas e cartões de crédito em um único lugar.

O projeto busca oferecer uma experiência intuitiva, responsiva e acessível, permitindo que os usuários tenham uma visão mais clara de sua organização financeira.

<sub>🚧 **Status: Em desenvolvimento** — As Sprints 01 (interface), 02 (backend, autenticação e persistência) e 03 (categorias e movimentações) estão concluídas. Cada conta nova já nasce com categorias padrão; a conta de demonstração (criada pelo seed) mostra dados fictícios.</sub>

## ✨ Funcionalidades

- [x] Interface inicial e identidade visual.
- [x] Dashboard com resumo, evolução mensal, despesas por categoria e movimentações recentes.
- [x] Layout responsivo e navegação.
- [x] Cadastro e autenticação de usuários (e-mail e senha).
- [x] Proteção de rotas e isolamento dos dados por usuário.
- [x] Cadastro e gerenciamento de receitas e despesas (lista com filtros por mês, tipo e categoria, e paginação).
- [x] Gerenciamento de categorias (com categorias padrão para contas novas).
- [ ] Navegação por mês no dashboard.
- [ ] Gerenciamento de contas financeiras.
- [ ] Controle de cartões de crédito e faturas.
- [ ] Acompanhamento de compras parceladas.
- [ ] Relatórios e visualização de dados financeiros.

> A lista representa o planejamento do projeto e será atualizada conforme as funcionalidades forem implementadas.

## 🛠️ Tecnologias utilizadas

- [Next.js 16](https://nextjs.org/) — App Router, Cache Components e React Compiler.
- [React 19](https://react.dev/) — Interfaces.
- [TypeScript](https://www.typescriptlang.org/) — Tipagem estática.
- [Tailwind CSS 4](https://tailwindcss.com/) — Estilização.
- [PostgreSQL](https://www.postgresql.org/) — Banco de dados relacional.
- [Prisma ORM 7](https://www.prisma.io/) — Acesso ao banco e migrações (com o adaptador `pg`).
- [Better Auth](https://www.better-auth.com/) — Autenticação por e-mail e senha.
- [Zod](https://zod.dev/) — Validação de dados e do ambiente.
- [Vitest](https://vitest.dev/) — Testes.

## 🚀 Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 20.19 ou superior (desenvolvido e testado com a 26.14) e npm.
- [PostgreSQL](https://www.postgresql.org/) 18 (a versão mais recente suportada pelo Prisma 7).
- [Git](https://git-scm.com/).

### 1. Clone o repositório

```bash
git clone https://github.com/DomMuniz/Mikash.git
cd Mikash
```

### 2. Crie o usuário e os bancos no PostgreSQL

Conecte como administrador (`psql -U postgres -h localhost`) e execute, trocando a senha:

```sql
CREATE ROLE mikash_app WITH LOGIN PASSWORD 'SUA_SENHA_AQUI' NOSUPERUSER NOCREATEROLE CREATEDB;
CREATE DATABASE mikash_dev OWNER mikash_app;
CREATE DATABASE mikash_test OWNER mikash_app;
```

- Use uma senha só com letras e números (caracteres especiais exigem codificação na URL).
- `CREATEDB` é necessário só em desenvolvimento: o Prisma Migrate cria um banco temporário ("shadow").
- `mikash_test` é usado apenas pelos testes.

### 3. Configure as variáveis de ambiente

**Faça isto antes do `npm install`:** o `postinstall` roda `prisma generate`, que lê a `DATABASE_URL`.

```bash
cp .env.example .env        # no PowerShell: Copy-Item .env.example .env
```

Preencha o `.env`:

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | Conexão com o banco de desenvolvimento (`mikash_dev`). |
| `TEST_DATABASE_URL` | Conexão com o banco de testes. O nome do banco **precisa terminar em `_test`**. |
| `BETTER_AUTH_SECRET` | Segredo para assinar cookies e tokens (mínimo de 32 caracteres). |
| `BETTER_AUTH_URL` | Endereço do app (`http://localhost:3000` em desenvolvimento). |
| `SEED_DEMO_PASSWORD` | Senha da conta de demonstração criada pelo seed (10 ou mais caracteres). |

Para gerar o segredo:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

O arquivo `.env` **nunca** vai para o Git (só o `.env.example`).

### 4. Instale as dependências

```bash
npm install
```

### 5. Aplique as migrações e crie a conta de demonstração

```bash
npm run db:migrate        # banco de desenvolvimento
npm run db:migrate:test   # banco de testes
npm run db:seed           # conta demo@example.com com dados fictícios
```

### 6. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Entre com `demo@example.com` e a senha definida em `SEED_DEMO_PASSWORD`, ou crie uma conta em `/cadastro` (ela começa com as categorias padrão e sem movimentações).

### Executando em modo de produção (mais rápido)

```bash
npm run build
npm run start
```

## 🧪 Scripts disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o ambiente de desenvolvimento. |
| `npm run build` | Gera a versão de produção. |
| `npm run start` | Inicia a aplicação em produção. |
| `npm run lint` | Executa a verificação estática do código. |
| `npm test` | Roda os testes (Vitest) no banco de testes. |
| `npm run test:watch` | Roda os testes em modo contínuo. |
| `npm run db:migrate` | Cria e aplica migrações no banco de desenvolvimento. |
| `npm run db:migrate:test` | Aplica as migrações no banco de testes. |
| `npm run db:seed` | Recria a conta de demonstração e confere os dados. |
| `npm run db:studio` | Abre o Prisma Studio. |
| `npm run db:test` · `env:test` · `schema:test` · `auth:test` | Verificações de conexão, ambiente, regras do banco e autenticação. |

O `npm install` também executa `prisma generate` (o cliente gerado fica em `src/generated/`, fora do Git).

### Testes

```bash
npm run db:migrate:test
npm test
```

Os testes usam o banco `mikash_test`, cujo nome é conferido antes de qualquer escrita, e cobrem o **isolamento entre usuários**, as consultas do dashboard, as regras de categorias e movimentações, a conversão de valores em reais e a validação dos formulários.

## 📁 Estrutura do projeto

```text
prisma/            # schema.prisma e migrações
scripts/           # seed, testes de banco/ambiente/autenticação, migração do banco de testes
tests/             # testes automatizados (Vitest)
src/
├── app/
│   ├── (app)/     # área autenticada: dashboard, movimentações e categorias
│   ├── (auth)/    # telas /entrar e /cadastro
│   └── api/auth/  # rota do Better Auth
├── components/    # auth, categories, charts, dashboard, layout, transactions e ui
├── data/          # dados de referência usados pelo seed
├── lib/           # funções puras (formatação, dinheiro, meses, regras)
├── schemas/       # esquemas de validação (Zod)
├── server/        # código só de servidor: env, db, auth, actions e queries
├── types/         # tipagens TypeScript
└── proxy.ts       # primeira barreira de autenticação
```

## 🔐 Arquitetura e segurança

- **Isolamento por usuário em duas camadas.** (1) Toda consulta recebe o `userId` **da sessão** e filtra por ele (`src/server/queries`); registros de outra pessoa viram "não encontrado". (2) O banco usa chave estrangeira composta, então uma movimentação não pode apontar para a categoria de outro usuário nem de tipo diferente.
- **Regra de lint:** páginas e componentes não podem importar o banco (`@/server/db`); o acesso passa pela camada `src/server`.
- **Autenticação.** Sessões no banco (7 dias), cookie `HttpOnly`. O `proxy.ts` só confere se há cookie (barreira otimista); a validação real acontece no servidor (`requireUser`), perto dos dados, inclusive em cada Server Action.
- **Cache Components.** Leituras de sessão e de dados ficam dentro de `Suspense`; toda página dinâmica tem o próprio `loading.tsx` (ou é estática).
- **Formulários.** Validados com Zod no servidor; o valor é digitado em reais (`1.234,56`) e convertido para **centavos inteiros**, sem ponto flutuante (máximo de R$ 10.000.000,00). As datas não têm hora.
- **Tipo da movimentação.** Receita ou despesa vem da categoria escolhida (e o banco garante a coerência).
- **Filtros na URL** (`?mes=`, `?tipo=`, `?categoria=`, `?pagina=`): valores inválidos são ignorados.
- **Código de servidor** marcado com `server-only`, e variáveis de ambiente validadas na inicialização (os erros nunca exibem os valores).
- **Cabeçalhos de segurança** (`nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) configurados em `next.config.ts`.

## 📝 Pendências conhecidas

- **Autenticação:** verificação de e-mail e recuperação de senha; **limite de tentativas** (as Server Actions de entrar e cadastrar chamam `auth.api` no servidor, que não passa pelo limitador do Better Auth: é preciso um limitador próprio antes de qualquer publicação).
- **Segurança:** `Content-Security-Policy` com nonce; Row-Level Security do PostgreSQL como reforço.
- **Produto:** navegação por mês no dashboard (hoje ele mostra o mês da última movimentação); contas bancárias e saldo inicial; cartões e faturas; parcelas; relatórios; arquivar categorias.
- **Acessibilidade:** mover o foco ao primeiro erro dos formulários e anunciar o resultado das ações.
- **Operação:** integração contínua (CI); testes ponta a ponta; definição da hospedagem (pool de conexões, `prisma generate` no pipeline, `BETTER_AUTH_URL` em https e segredo próprio de produção).
- **Dependências:** o `overrides` do `effect` (correção de segurança) sai quando o Prisma 7 incluir a versão corrigida; avisos de peer do ESLint 10; migração futura para o Prisma 8; o Node 26 não consta na lista oficial do Prisma 7 (funciona nos testes do projeto).

## ☁️ Deploy

A hospedagem ainda não foi definida. Antes de publicar, consulte a [documentação de deploy do Next.js](https://nextjs.org/docs/app/building-your-application/deploying) e atente-se às pendências de operação acima.

## 📌 Sobre o projeto

O Mikash é um projeto em desenvolvimento com finalidade de aprendizado, evolução técnica e construção de um produto funcional de gestão financeira pessoal.

As funcionalidades serão implementadas de maneira incremental, priorizando organização, segurança, usabilidade e boas práticas de desenvolvimento.

---

**Mikash** — Sua vida financeira em equilíbrio.