# `manaAPI` <img align="right" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/490.png" width="200"/>

![CI Workflow](https://img.shields.io/github/actions/workflow/status/daviifm/pokemon-manager-api/ci.yml?branch=master)
![License](https://img.shields.io/badge/license-ISC-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)
![Node.js](https://img.shields.io/badge/Node.js-22-green)

API RESTful para gerenciamento de Treinadores e Pokémons, desenvolvida como projeto da disciplina de Tópicos Especiais em Engenharia de Software, seguindo os princípios da **Clean Architecture**.

🔗 **URL de Produção:** [https://pokemanager-api.onrender.com](https://pokemanager-api.onrender.com)
📖 **Documentação Swagger:** [https://pokemanager-api.onrender.com/api/docs](https://pokemanager-api.onrender.com/api/docs)

Na Entrega 2, a API passou a **persistir os dados em PostgreSQL**, **validar toda entrada com Zod** e **buscar os dados oficiais na PokéAPI**, com a regra de que cada treinador carrega no máximo **6 Pokémons**.

Na Entrega 3, ganhou um **módulo de segurança completo**: cadastro com **senha criptografada (bcrypt)**, **login com JWT** (access token + refresh token guardado no banco, com rotação e logout por blacklist), **controle de acesso por perfil (RBAC)** com treinadores comuns (`TRAINER`) e líderes de ginásio (`GYM_LEADER`), rotas `/me` que agem sempre em nome de quem está logado, e o **hardening de borda recomendado pela OWASP** (Helmet, CORS restritivo, rate limiting, sanitização de entrada contra NoSQL injection e XSS, respostas sem dados sensíveis e validação do `.env` no boot com fail-fast).

Na Entrega 4, o projeto ganhou **automação e produção**: **suíte de testes** com Jest (104 testes unitários e E2E com Supertest, 100% de cobertura no domínio e nos casos de uso), **ESLint + Prettier** sem alertas, **pipeline de CI no GitHub Actions** (lint, typecheck, migrations e testes contra um PostgreSQL efêmero a cada push/PR) e **deploy em nuvem** no Render, com banco PostgreSQL no Neon.

## ✅ Tudo Funcionando

| Requisito | Evidência | Onde conferir |
| --------- | --------- | ------------- |
| Testes unitários (Use Cases com repositórios em memória) | 78 testes passando | `npm run test:unit` |
| Testes E2E com Supertest (Register, Login, Catch, List) | 26 testes passando | `npm run test:integration` |
| Cobertura do domínio e dos casos de uso | **100%** (meta: 80%) | `npm run test:coverage` |
| Lint, typecheck e testes a cada push/PR | Pipeline verde | Badge no topo · aba **Actions** |
| API em produção | Render + PostgreSQL no Neon | [URL de produção](https://pokemanager-api.onrender.com) |
| Swagger em produção | OpenAPI 3.0 com botão **Authorize** | [/api/docs](https://pokemanager-api.onrender.com/api/docs) |
| Docker multi-stage + Compose | API + PostgreSQL + migrations | `docker compose up -d` |
| Autenticação, RBAC e OWASP (Entrega 3) | Testados nos E2E e no fluxo abaixo | `tests/integration/` |

### Suíte de testes

```text
$ npm run test:coverage

PASS tests/unit/team-limit.use-case.spec.ts
  ✓ deve permitir capturar até o 6º Pokémon
  ✓ deve lançar ConflictError ao tentar capturar o 7º Pokémon
  ✓ não deve contar Pokémons de outros treinadores no limite
  ...
PASS tests/integration/team.e2e.test.ts
  ✓ 401: sem token
  ✓ 201: captura com dados da PokéAPI, usando o treinador do TOKEN
  ✓ 409: o 7º Pokémon é recusado (limite de 6 no time)
  ✓ lista o time do treinador pelas três rotas
  ...
PASS tests/integration/auth.e2e.test.ts
PASS tests/integration/rbac.e2e.test.ts
PASS tests/integration/security.e2e.test.ts
...
-----------------------------|---------|----------|---------|---------|
File                         | % Stmts | % Branch | % Funcs | % Lines |
-----------------------------|---------|----------|---------|---------|
All files                    |     100 |      100 |     100 |     100 |
-----------------------------|---------|----------|---------|---------|
Test Suites: 12 passed, 12 total
Tests:       104 passed, 104 total
```

### O fluxo principal, de ponta a ponta

Respostas reais da API (ids e tokens encurtados). Para repetir em produção, troque `localhost:3333` pela URL do Render.

```bash
# Saúde da API (é o health check do Render)
$ curl https://pokemanager-api.onrender.com/
{"status":"ok","message":"PokéManager API no ar","docs":"/api/docs"}

# 1. Register: a resposta nunca traz a senha nem o hash
$ curl -X POST localhost:3333/api/v1/auth/register -H "Content-Type: application/json" \
    -d '{"name":"Ash Ketchum","email":"ash@pallet.com","city":"Pallet Town","password":"pikachu123"}'
{"message":"Treinador cadastrado com sucesso! Faça login para obter seu token.",
 "data":{"id":"3a1b0d4f-...","name":"Ash Ketchum","city":"Pallet Town","role":"TRAINER","email":"ash@pallet.com"}}

# 2. Login: access token (JWT, 15 min) + refresh token (7 dias, uso único)
$ curl -X POST localhost:3333/api/v1/auth/login -H "Content-Type: application/json" \
    -d '{"email":"ash@pallet.com","password":"pikachu123"}'
{"message":"Login realizado com sucesso!","data":{"trainer":{...},"accessToken":"eyJhbGciOiJIUzI1NiIs...",
 "refreshToken":"9f2c4e7a...","tokenType":"Bearer","expiresIn":"15m"}}

# 3. Catch sem token → 401
$ curl -X POST localhost:3333/api/v1/me/team/catch -H "Content-Type: application/json" -d '{"name":"pikachu"}'
{"status":"error","statusCode":401,"message":"Token JWT não fornecido"}

# 4. Catch com token → 201, dados completos vindos da PokéAPI
$ curl -X POST localhost:3333/api/v1/me/team/catch -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" -d '{"name":"pikachu","level":12}'
{"message":"Pokémon capturado com sucesso!","data":{"id":"0f4a61fa-...","pokedexNumber":25,"name":"pikachu",
 "types":["electric"],"level":12,"baseStats":{"hp":35,"attack":55,"defense":40,"specialAttack":50,
 "specialDefense":50,"speed":90,"total":320},"trainerId":"3a1b0d4f-...","spriteUrl":"https://...25.png",
 "baseExperience":112,"height":4,"weight":60}}

# 5. Regra dos 6: o 7º Pokémon → 409
{"status":"error","statusCode":409,"message":"O treinador já possui o limite máximo de 6 Pokémons em seu time"}

# 6. List: o time de quem está logado
$ curl localhost:3333/api/v1/me/team -H "Authorization: Bearer $TOKEN"
{"data":[{"name":"pikachu",...},{"name":"bulbasaur",...}, ...],"meta":{"size":6,"maxSize":6}}

# 7. RBAC: um TRAINER tentando alterar perfis → 403
{"status":"error","statusCode":403,"message":"Acesso não autorizado para este recurso"}

# 8. Logout: o mesmo token passa a ser recusado (blacklist)
{"message":"Sessão encerrada com sucesso."}
{"status":"error","statusCode":401,"message":"Sessão encerrada. Faça login novamente."}
```

Cabeçalhos de segurança do Helmet em qualquer resposta:

```text
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
(sem X-Powered-By)
```

## Tecnologias Utilizadas

- **Node.js** — ambiente de execução JavaScript
- **TypeScript** — superset tipado de JavaScript, compilado antes da execução
- **Express** — framework para construção de APIs HTTP
- **PostgreSQL** — banco de dados relacional
- **Prisma** — ORM que gera as consultas SQL e controla as migrations do banco
- **pg** — driver nativo do PostgreSQL, usado na versão do repositório com SQL escrito à mão
- **Zod** — validação dos dados de entrada, das respostas da PokéAPI e das variáveis de ambiente
- **Axios** + **Cockatiel** — chamadas à PokéAPI com timeout, retry e circuit breaker
- **bcryptjs** — hash das senhas (algoritmo bcrypt)
- **jsonwebtoken** — emissão e validação dos tokens JWT
- **Helmet**, **cors**, **express-rate-limit** e **express-mongo-sanitize** — cabeçalhos de segurança, controle de origem, limite de requisições e sanitização de entrada
- **Docker / Docker Compose** — sobe o banco, as migrations, a API e o pgAdmin
- **Jest + ts-jest + Supertest** — testes unitários (com dublês em memória) e testes E2E das rotas HTTP
- **GitHub Actions** — Integração Contínua (CI) a cada push e Pull Request
- **Render + Neon** — hospedagem da API e do banco PostgreSQL em nuvem
- **Swagger UI Express** + **swagger-autogen** — geração e exibição automática de documentação OpenAPI 3.0
- **tsx** — executor de TypeScript com hot-reload para desenvolvimento
- **ESLint (flat config) + Prettier** — padronização e qualidade de código, sem alertas

## Como Executar o Projeto Localmente

### Pré-requisitos
- Docker e Docker Compose instalados.
- Node.js 22.12 ou mais novo (para rodar os testes e o modo de desenvolvimento).

```bash
# 1. Clone o repositório
$ git clone https://github.com/daviifm/pokemon-manager-api.git

# 2. Acesse a pasta
$ cd pokemon-manager-api

# 3. Configure as variáveis de ambiente
$ cp .env.example .env

# 4. Suba a aplicação via Docker (API + PostgreSQL + migrations + pgAdmin)
$ docker compose up -d

# 5. Execute os testes
$ npm install
$ npm run test
```

- API: `http://localhost:3333` · Swagger: `http://localhost:3333/api/docs` · pgAdmin: `http://localhost:8080`

Os testes não precisam do Docker: eles usam o banco em memória e uma PokéAPI simulada (`.env.test`).

## Arquitetura

O projeto segue **Clean Architecture**, organizado em 4 camadas concêntricas, onde camadas internas nunca dependem de camadas externas:

```
Domain  →  Application  →  Infrastructure  →  Main
(regras)   (casos de uso)   (detalhes técnicos)  (composição)
```

### Estrutura de Pastas (Entrega 4)

```
.github/workflows/ci.yml                 # Pipeline de CI (lint, typecheck, migrations, testes, build)
render.yaml                              # Deploy no Render descrito como código (Blueprint)
jest.config.ts                           # Jest + ts-jest, aliases e meta de cobertura (80%)
eslint.config.mjs · .prettierrc          # Qualidade de código (flat config)
tsconfig.json · tsconfig.build.json      # Desenvolvimento (src + tests) · build de produção (só src)

tests/
├── unit/                                # Testes isolados de entidades e casos de uso (*.spec.ts)
├── integration/                         # Testes E2E das rotas HTTP com Supertest (*.test.ts)
├── mocks/                               # Dublês: repositórios em memória, FakeHashProvider, PokéAPI falsa
└── helpers/                             # Fábricas de dados e utilitários dos testes

prisma/
├── schema.prisma                        # Modelo das tabelas (trainers com perfil e senha, pokemons)
├── migrations/                          # Histórico do banco (+ add_auth_and_rbac, add_refresh_token_table)
└── sql/create-tables.sql                # Mesmo modelo em SQL puro (para o driver pg)

src/
├── @types/express/index.d.ts            # Ensina o TypeScript que o Request tem `req.user`
│
├── domain/                              # Regras de negócio puras — sem dependências externas
│   ├── entities/
│   │   ├── pokemon.ts                   # Entidade com validação de invariantes (nível, tipos)
│   │   └── trainer.ts                   # Entidade + perfil (TRAINER/GYM_LEADER) + hash da senha
│   ├── value-objects/                   # base-stats.ts (1 a 255 + BST), pokemon-type.ts (18 tipos)
│   ├── errors/                          # AppError → NotFound, Conflict, Validation,
│   │                                    #   Unauthorized (401), Forbidden (403)
│   ├── repositories/                    # Contratos de persistência (+ token-repository: sessões e blacklist)
│   └── providers/                       # Contratos de serviços externos
│       ├── poke-api-gateway.ts          # IPokeApiGateway (PokéAPI)
│       ├── hash-provider.ts             # HashProvider (criptografia de senha)
│       └── token-provider.ts            # TokenProvider (emissão/validação de tokens)
│
├── application/                         # Orquestração da lógica de negócio
│   ├── dtos/
│   └── use-cases/                       # Autenticação: register-trainer, authenticate-trainer,
│                                        #   refresh-token, logout, get-current-user,
│                                        #   change-trainer-role, release-pokemon, ensure-gym-leader
│                                        # Pokédex e captura: search-pokedex, capture-pokemon,
│                                        #   get-trainer-team, ensure-team-has-room (regra dos 6)
│                                        # Pokémon e Treinador: CRUD, busca e estatísticas
│
├── infrastructure/                      # Implementações concretas de frameworks/bibliotecas
│   ├── config/
│   │   └── env.ts                       # Validação do .env com Zod no boot (fail-fast)
│   ├── database/                        # prisma/repositories/, pg/ e in-memory/ (mesmo contrato)
│   ├── providers/
│   │   ├── poke-api-axios-gateway.ts    # PokéAPI real (Axios + Zod + resiliência)
│   │   ├── in-memory-pokemon-gateway.ts # PokéAPI simulada (sem internet)
│   │   ├── bcrypt-hash-provider.ts      # Hash de senha com bcryptjs
│   │   └── jwt-token-provider.ts        # Tokens com jsonwebtoken
│   └── http/
│       ├── config/                      # helmet-options.ts, cors-options.ts
│       ├── routes/                      # auth, me, pokedex, pokemons, trainers (+ Swagger)
│       ├── schemas/                     # Schemas Zod
│       ├── middlewares/                 # ensure-authenticated, ensure-role, rate-limiter,
│       │                                #   sanitize-request, validate-request, async-handler, error-handler
│       └── controllers/                 # Controllers (sem try/catch) + presenters (DTOs de saída)
│
└── main/                                # Ponto de entrada e composição das dependências
    ├── factories/                       # Composition Root: banco, gateway, hash, token, middlewares
    ├── config/
    │   ├── swagger-generator.ts
    │   └── swagger-output.json
    ├── app.ts                           # Monta o Express (borda de segurança na ordem certa, rotas, erros)
    └── server.ts                        # Valida o ambiente, cria o primeiro líder e abre a porta
```

Essa separação segue o **Princípio de Inversão de Dependência**. Na Entrega 3 isso aparece de novo: os Use Cases de login e cadastro dependem das interfaces `HashProvider` e `TokenProvider`, e não do `bcryptjs` ou do `jsonwebtoken`. Trocar bcrypt por argon2, por exemplo, exige apenas uma nova implementação em `infrastructure/providers/`.

## Quem pode fazer o quê (RBAC)

| Ação | Anônimo | `TRAINER` | `GYM_LEADER` |
| ---- | :-----: | :-------: | :----------: |
| Cadastrar-se, fazer login, renovar a sessão | ✅ | ✅ | ✅ |
| Ver o próprio perfil (`/auth/me`), fazer logout | — | ✅ | ✅ |
| Consultar Pokédex, catálogo, times e treinadores | ✅ | ✅ | ✅ |
| Ver o próprio e-mail / o e-mail de todos | — | próprio | todos |
| Capturar e soltar Pokémons do **próprio** time (`/me/team`) | — | ✅ | ✅ |
| Soltar Pokémon de **outro** treinador | — | ❌ 403 | ✅ |
| Editar ou remover o **próprio** cadastro | — | ✅ | ✅ |
| Editar ou remover **outro** treinador | — | ❌ 403 | ✅ |
| Gerenciar o catálogo (`POST`/`PUT`/`PATCH`/`DELETE /pokemons`) | — | ❌ 403 | ✅ |
| Alterar o perfil de acesso de alguém | — | ❌ 403 | ✅ (menos o próprio) |

Sem token, as ações marcadas com "—" respondem **401**.

## Endpoints da API

Base URL: `http://localhost:3333/api/v1` · 🔒 = exige `Authorization: Bearer <accessToken>`

### Autenticação (endpoints mínimos da Entrega 3)

| Verbo    | Rota                        | Descrição                                                         | Acesso            | Sucesso          | Erros                   |
| -------- | --------------------------- | ----------------------------------------------------------------- | ----------------- | ---------------- | ----------------------- |
| `POST`   | `/auth/register`            | Cadastro de treinador com senha criptografada                     | Público           | `201 Created`    | `400` `409` `429`       |
| `POST`   | `/auth/login`               | Login: devolve o access token (JWT Bearer) e o refresh token      | Público           | `200 OK`         | `400` `401` `429`       |
| `POST`   | `/me/team/catch`            | Captura um Pokémon para o time de quem está logado                | 🔒 Logado         | `201 Created`    | `400` `401` `404` `409` `503` |
| `DELETE` | `/me/team/:captureId`       | Solta um Pokémon (só o dono, ou um líder)                         | 🔒 Logado         | `204 No Content` | `400` `401` `403` `404` |
| `PATCH`  | `/trainers/:id/role`        | Altera o perfil de acesso de um treinador                         | 🔒 `GYM_LEADER`   | `200 OK`         | `400` `401` `403` `404` |

### Ciclo de vida da sessão (tasks da Entrega 3)

| Verbo  | Rota                  | Descrição                                                                 | Acesso    | Sucesso  | Erros             |
| ------ | --------------------- | ------------------------------------------------------------------------- | --------- | -------- | ----------------- |
| `GET`  | `/auth/me`            | Perfil de quem está logado (sem senha)                                    | 🔒 Logado | `200 OK` | `401` `429`       |
| `POST` | `/auth/refresh-token` | Rotação: queima o refresh token usado e devolve um par novo               | Público   | `200 OK` | `400` `401` `429` |
| `POST` | `/auth/logout`        | Coloca o access token na blacklist e apaga os refresh tokens              | 🔒 Logado | `200 OK` | `401` `429`       |

Extra: `GET /me/team` (meu time).

### Endpoints mínimos da Entrega 2

| Verbo  | Rota                               | Descrição                                                                 | Acesso | Sucesso       | Erros                   |
| ------ | ---------------------------------- | ------------------------------------------------------------------------- | ------ | ------------- | ----------------------- |
| `GET`  | `/pokedex/search?name=pikachu`     | Consulta direto na PokéAPI e devolve o DTO formatado (não salva no banco) | Público | `200 OK`     | `400` `404` `503`       |
| `POST` | `/trainers`                        | Cadastra um treinador (agora com senha; igual ao `/auth/register`)        | Público | `201 Created` | `400` `409`            |
| `POST` | `/trainers/:trainerId/captures`    | Captura: busca na PokéAPI, valida a regra dos 6 e salva no time           | 🔒 O próprio ou `GYM_LEADER` | `201 Created` | `400` `401` `403` `404` `409` `503` |
| `GET`  | `/trainers/:trainerId/team`        | Lista o time atual do treinador                                           | Público | `200 OK`     | `400` `404`             |

### Pokémons (catálogo)

| Verbo    | Rota                     | Descrição                                                   | Acesso          | Sucesso          | Erros                         |
| -------- | ------------------------ | ----------------------------------------------------------- | --------------- | ---------------- | ----------------------------- |
| `GET`    | `/pokemons`              | Lista com filtros e paginação                               | Público         | `200 OK`         | `400`                         |
| `GET`    | `/pokemons/search?name=` | Busca parcial pelo nome no banco (ignora maiúsculas)        | Público         | `200 OK`         | `400`                         |
| `GET`    | `/pokemons/stats`        | Estatísticas gerais do catálogo (total e contagem por tipo) | Público         | `200 OK`         | —                             |
| `GET`    | `/pokemons/:id`          | Busca um Pokémon pelo ID                                    | Público         | `200 OK`         | `400` `404`                   |
| `POST`   | `/pokemons`              | Cadastra um Pokémon com os dados da PokéAPI                 | 🔒 `GYM_LEADER` | `201 Created`    | `400` `401` `403` `404` `409` `503` |
| `PUT`    | `/pokemons/:id`          | Substitui nível e treinador                                 | 🔒 `GYM_LEADER` | `200 OK`         | `400` `401` `403` `404` `409` |
| `PATCH`  | `/pokemons/:id/level`    | Atualiza só o nível                                         | 🔒 `GYM_LEADER` | `200 OK`         | `400` `401` `403` `404`       |
| `DELETE` | `/pokemons/:id`          | Remove um Pokémon pelo ID                                   | 🔒 `GYM_LEADER` | `204 No Content` | `401` `403` `404`             |

Filtros do `GET /pokemons`: `type`, `minLevel` (padrão 1), `maxLevel` (padrão 100), `trainerId`, `page` (padrão 1) e `limit` (padrão 10, máximo 50).

### Treinadores

| Verbo    | Rota            | Descrição                                              | Acesso                       | Sucesso          | Erros                         |
| -------- | --------------- | ------------------------------------------------------ | ---------------------------- | ---------------- | ----------------------------- |
| `GET`    | `/trainers`     | Lista os treinadores                                   | Público (token opcional)     | `200 OK`         | `401`                         |
| `GET`    | `/trainers/:id` | Busca um treinador pelo ID                             | Público (token opcional)     | `200 OK`         | `400` `404`                   |
| `PATCH`  | `/trainers/:id` | Atualiza nome, e-mail ou cidade                        | 🔒 O próprio ou `GYM_LEADER` | `200 OK`         | `400` `401` `403` `404` `409` |
| `DELETE` | `/trainers/:id` | Remove o treinador (seus Pokémons ficam sem treinador) | 🔒 O próprio ou `GYM_LEADER` | `204 No Content` | `401` `403` `404`             |

### Exemplo — cadastro e login

```http
POST /api/v1/auth/register
Content-Type: application/json

{ "name": "Ash Ketchum", "email": "ash@pallet.com", "city": "Pallet Town", "password": "pikachu123" }
```

A resposta nunca traz a senha nem o hash; um `"role": "GYM_LEADER"` enviado no corpo é ignorado:

```json
{
  "message": "Treinador cadastrado com sucesso! Faça login para obter seu token.",
  "data": { "id": "3fa85f64-...", "name": "Ash Ketchum", "city": "Pallet Town", "role": "TRAINER", "email": "ash@pallet.com" }
}
```

```http
POST /api/v1/auth/login
Content-Type: application/json

{ "email": "ash@pallet.com", "password": "pikachu123" }
```

```json
{
  "message": "Login realizado com sucesso!",
  "data": {
    "trainer": { "id": "3fa85f64-...", "name": "Ash Ketchum", "city": "Pallet Town", "role": "TRAINER", "email": "ash@pallet.com" },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "9f2c4e7a1b3d5f60718293a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4",
    "tokenType": "Bearer",
    "expiresIn": "15m"
  }
}
```

O `accessToken` (JWT) vale 15 minutos. O `refreshToken` é um valor aleatório guardado no banco (só o hash SHA-256), vale 7 dias e só pode ser usado **uma vez** em `POST /auth/refresh-token`.

### Exemplo — logout

```http
POST /api/v1/auth/logout
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

```json
{ "message": "Sessão encerrada com sucesso." }
```

Depois disso, o mesmo token responde `401` com `"Sessão encerrada. Faça login novamente."`, e o refresh token não renova mais.

### Exemplo — captura protegida

```http
POST /api/v1/me/team/catch
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{ "name": "pikachu" }
```

O treinador é o dono do token: mesmo que o corpo traga outro `trainerId`, ele é ignorado. O nível é opcional (padrão 5). A resposta traz tipos, status base com BST, sprite, experiência, altura e peso vindos da PokéAPI. O 7º Pokémon do time responde `409`.

### Formato dos erros

Todos os erros passam por um middleware global e saem sempre no mesmo formato:

```json
{
  "status": "error",
  "statusCode": 403,
  "message": "Você não tem permissão para alterar Pokémons de outro treinador"
}
```

| Status | Quando acontece |
| ------ | --------------- |
| `400`  | Dados inválidos (Zod), ID que não é UUID, treinador inexistente, JSON malformado |
| `401`  | Sem token, token inválido/expirado/adulterado, sessão encerrada (logout), refresh token inválido ou já usado, ou e-mail/senha errados (**não autenticado**) |
| `403`  | Autenticado, mas sem permissão: perfil insuficiente ou recurso de outro treinador (**não autorizado**); origem bloqueada pelo CORS |
| `404`  | Pokémon, treinador ou rota inexistente; espécie não existe na PokéAPI |
| `409`  | E-mail de treinador repetido; time do treinador já tem 6 Pokémons |
| `413`  | Corpo da requisição maior que 10 KB |
| `429`  | Limite excedido: 100 requisições/15 min por IP, ou 5 tentativas/5 min em login e renovação de token |
| `500`  | Erro inesperado: responde `"Erro interno no servidor."`, e o detalhe fica só no log |
| `503`  | PokéAPI fora do ar ou lenta demais |

## Documentação Interativa (Swagger)

A API conta com documentação OpenAPI 3.0 gerada automaticamente a partir do código-fonte, evitando desatualização entre código e documentação (*Code-Doc Drift*).

Com o servidor rodando, acesse:
```
http://localhost:3333/api/docs
```

As rotas estão agrupadas nas tags **Auth**, **Me**, **Pokedex**, **Pokemons** e **Trainers**, e as protegidas aparecem com um cadeado. Para testá-las: faça login em `POST /auth/login`, copie o `accessToken`, clique em **Authorize** e cole o token (sem a palavra `Bearer`).

## Outras Formas de Executar

### Tudo no Docker, acompanhando os logs

```bash
cp .env.example .env      # troque o JWT_SECRET por um valor aleatório
docker compose up --build
```

O Docker sobe o PostgreSQL, aplica as migrations (serviço `migrate`) e só então inicia a API. Na primeira subida, é criado o líder de ginásio definido em `ADMIN_EMAIL`/`ADMIN_PASSWORD`.

- API: `http://localhost:3333`
- Swagger: `http://localhost:3333/api/docs`
- pgAdmin: `http://localhost:8080` (login no `.env`)

### API na máquina, banco no Docker

```bash
npm install
cp .env.example .env
docker compose up -d postgres pgadmin
npx prisma migrate dev
npm run dev
```

### Variáveis de ambiente

Todas são validadas com Zod no boot (`src/infrastructure/config/env.ts`). Se alguma estiver faltando ou errada, a API **não inicia** (`process.exit(1)`) e mostra exatamente o que corrigir. O `.env.example` é o contrato versionado com todas elas.

| Variável | Valores | Efeito |
| -------- | ------- | ------ |
| `DB_DRIVER` | `prisma` (padrão), `pg` ou `memory` | Qual implementação de banco a API usa |
| `DATABASE_URL` | URL do PostgreSQL | Conexão com o banco (obrigatória fora do modo `memory`) |
| `USE_EXTERNAL_API` | `true` (padrão) ou `false` | `false` usa uma PokéAPI simulada, sem internet |
| `JWT_SECRET` | ≥ 32 caracteres | Segredo que assina os access tokens (obrigatório) |
| `JWT_EXPIRES_IN` | padrão `15m` | Validade do access token |
| `REFRESH_TOKEN_EXPIRES_IN_DAYS` | padrão `7` | Validade do refresh token |
| `FRONTEND_URL` | URL (ou várias, separadas por vírgula) | Whitelist do CORS |
| `API_RATE_LIMIT_MAX` / `AUTH_RATE_LIMIT_MAX` | padrão `100` / `5` | Requisições por IP a cada 15 min / tentativas de login e renovação por IP a cada 5 min |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | opcionais | Primeiro líder de ginásio, criado na subida se ainda não existir |

Para testar sem banco e sem internet:

```bash
DB_DRIVER=memory USE_EXTERNAL_API=false npm run dev
```

### Scripts disponíveis

| Script | O que faz |
| ------ | --------- |
| `npm run dev` | Gera o Swagger e sobe a API com hot-reload |
| `npm run build` | Swagger + compilação de produção (`tsconfig.build.json`, sem os testes) |
| `npm start` | Sobe a API já compilada (`dist/`) |
| `npm run start:prod` | Aplica as migrations pendentes e sobe a API (usado no deploy) |
| `npm test` | Todos os testes, em sequência |
| `npm run test:unit` | Só os unitários (milissegundos, sem banco) |
| `npm run test:integration` | Só os E2E (Supertest), com o `.env.test` |
| `npm run test:watch` | Modo interativo durante o desenvolvimento |
| `npm run test:coverage` | Relatório de cobertura (`coverage/lcov-report/index.html`) |
| `npm run test:ci` | Testes + cobertura com meta mínima de 80% (usado no CI) |
| `npm run lint` / `lint:fix` | ESLint sem nenhum alerta permitido / correção automática |
| `npm run format` | Prettier em `src/` e `tests/` |
| `npm run typecheck` | Verificação de tipos do TypeScript, sem gerar arquivos |

## Testes Automatizados

A suíte segue a **pirâmide de testes**: muitos testes unitários rápidos na base e testes E2E das rotas principais no topo.

| Camada | Onde | Quantidade | O que cobre |
| ------ | ---- | ---------- | ----------- |
| Unitários | `tests/unit/*.spec.ts` | 78 | Entidades, value objects e **todos os casos de uso**, com repositórios em memória e um `FakeHashProvider` (sem banco, sem bcrypt, sem internet) |
| Integração / E2E | `tests/integration/*.test.ts` | 26 | Rotas HTTP com Supertest: **Register, Login, Catch e List**, sessão (refresh e logout), RBAC e a borda de segurança |

- **Cobertura:** 100% de statements, branches, functions e lines no domínio e nos casos de uso (a meta configurada no `jest.config.ts` é 80%).
- **Regra dos 6:** testada no caso de uso (`tests/unit/team-limit.use-case.spec.ts`) e na rota (`tests/integration/team.e2e.test.ts`).
- Localmente, os E2E usam o banco em memória; **no CI, os mesmos testes rodam contra o PostgreSQL real** do pipeline, via Prisma.

## Integração Contínua (CI)

O arquivo `.github/workflows/ci.yml` roda a cada **push** e **Pull Request** nas branches `master` e `develop` (e também manualmente, pelo botão **Run workflow** da aba Actions):

```
checkout → Node 22 + cache npm → npm ci → prisma generate → lint + typecheck
        → prisma migrate deploy (PostgreSQL efêmero) → testes com cobertura → build
        → relatório de cobertura como artefato
```

Com a **branch protection** ativada na `master`, um Pull Request só pode ser mesclado se o pipeline passar.

## Deploy em Produção

| Peça | Serviço | Como |
| ---- | ------- | ---- |
| API | **Render** (plano gratuito) | `render.yaml` (Blueprint): build com `npm run build`, início com `npm run start:prod` (aplica as migrations e sobe) |
| Banco | **Neon** (PostgreSQL gerenciado) | `DATABASE_URL` configurada no Render |
| Documentação | Swagger em `/api/docs` | O Swagger não tem `host` fixo: funciona na URL de produção sem ajustes |

No plano gratuito do Render, a API "dorme" após 15 minutos sem acesso; a primeira requisição depois disso leva cerca de 1 minuto.

## Decisões de Projeto Relevantes

- **Autenticação ≠ Autorização**: o `ensureAuthenticated` responde "quem é você?" (falhou → **401**); o `ensureRole` e o `ensureSelfOrRole` respondem "você pode fazer isso?" (falhou → **403**).
- **Senhas com bcrypt**: só o hash (com salt aleatório e custo 10) vai para o banco. A senha é limitada a 72 caracteres, porque o bcrypt ignora o que passar disso.
- **Sessão com ciclo de vida**: o access token (JWT) dura 15 minutos e carrega o perfil; o refresh token é aleatório, fica no banco (só o hash SHA-256) e dura 7 dias. A renovação faz **rotação** (o token usado é queimado) e relê o perfil do banco. O **logout** coloca o access token numa **blacklist** até ele expirar, e o `ensureAuthenticated` consulta essa lista antes de validar a assinatura.
- **JWT blindado**: o algoritmo é fixado em `HS256` (bloqueia o ataque `alg: none`), e um token adulterado, expirado ou do tipo errado (refresh no lugar do access) responde 401. Nada sensível vai no payload, que é só codificado em Base64.
- **O id vem do token, não da requisição**: nas rotas `/me`, o treinador é sempre quem está logado. Mandar outro `trainerId` no corpo não tem efeito.
- **Sem enumeração de usuários**: e-mail inexistente e senha errada recebem a mesma mensagem (`"E-mail ou senha inválidos"`).
- **Serialização segura**: os presenters montam o JSON por **lista branca** de campos, então o hash da senha nunca sai. O e-mail (dado pessoal) só aparece para o próprio treinador ou para um líder.
- **Hardening de borda, na ordem do material**: Helmet (HSTS, anti-clickjacking, nosniff, sem `X-Powered-By`) → CORS com whitelist (`FRONTEND_URL`) → rate limit global (100/15 min) → corpo limitado a 10 KB → sanitização contra NoSQL injection e XSS → Swagger → rate limit estrito em login e renovação (5/5 min) → rotas → errorHandler.
- **Fail-fast no `.env`**: a configuração é validada com Zod antes de qualquer outra coisa e exportada congelada; segredo curto ou ausente impede a API de subir.
- **Primeiro líder sem atalhos**: como só um `GYM_LEADER` promove outros, o primeiro é criado na subida a partir do `.env`. Ninguém se cadastra como líder, e um líder não pode alterar o próprio perfil (evita o sistema ficar sem administrador).
- Mantidas da Entrega 2: validação em camadas (Zod → entidade → Use Case), tratamento global de erros, Gateway com Camada Anti-Corrupção e resiliência, IDs UUID, integridade garantida pelo banco, SQL parametrizado e Composition Root.

## Entrega 3 em relação à proposta

### Requisitos ainda não implementados

- Nenhum dos requisitos da Entrega 3 ficou pendente.

### Implementado de forma diferente da proposta

| Proposta | Como ficou | Motivo |
| -------- | ---------- | ------ |
| Perfis `USER` / `ADMIN` (material) e `GYM_LEADER`/Admin (especificação) | `TRAINER` e `GYM_LEADER` | Nomes do domínio Pokémon; `GYM_LEADER` é o administrador, como pede a especificação |
| "Soltar Pokémon" com `DELETE` | O Pokémon fica **sem dono** (`trainerId = null`) e continua no catálogo | O exercício do material fala em "desassociar/soltar"; é o mesmo comportamento de quando um treinador é removido |
| Cadastro só em `/auth/register` | `POST /trainers` (da Entrega 2) foi mantido e agora faz o mesmo cadastro com senha | Não quebrar a rota mínima da Entrega 2 |
| Login em `/auth/sessions` (material) | `/auth/login` | Nome exigido pela especificação; o `authRateLimiter` protege essa rota |
| Material assina o JWT direto no Use Case (`import { sign } from 'jsonwebtoken'`) | Interface `TokenProvider` no domínio e `JwtTokenProvider` na infraestrutura | Mesmo princípio de Inversão de Dependência que o material aplica ao `HashProvider` |
| Middleware pronto do `express-mongo-sanitize` | Função `sanitize` da mesma biblioteca, e o campo `password` não é alterado | O middleware pronto quebra no Express 5 (`req.query` é somente leitura); alterar a senha em silêncio mudaria a senha da pessoa |
| CORS só com a whitelist e erro com `new Error` | Whitelist + a própria origem da API; erro como `AppError` 403 | O Swagger envia `Origin` nos POSTs (o login seria bloqueado); com `Error` comum a resposta seria 500 |
| Tokens salvos como estão | Refresh tokens e blacklist guardam o hash SHA-256 | Se o banco vazar, os tokens não servem |

### Funcionalidades adicionais

- **Renovação relendo o perfil do banco**: quem é promovido recebe o papel novo no próximo refresh.
- **Rota extra** `GET /me/team` (meu time).
- **Regra "o próprio ou o líder"** (`ensureSelfOrRole`) para editar/remover treinadores e capturar por `/trainers/:trainerId/captures`.
- **E-mail visível só para o dono ou o líder** nas rotas públicas de treinadores (autenticação opcional).
- **Primeiro líder criado pelo `.env`** e bloqueio de alterar o próprio perfil.
- **Proteção contra enumeração de usuários** (mesma mensagem para e-mail inexistente e senha errada).
- **Botão Authorize no Swagger**, com o token mantido ao recarregar a página.

## Pendências da Entrega 2 (concluídas)

1. ✅ **`GET /pokedex/search?name=`**: consulta direto na PokéAPI, sem salvar no banco.
2. ✅ **`POST /trainers/:trainerId/captures`** e **`GET /trainers/:trainerId/team`** com os caminhos pedidos (antes a captura e o time eram feitos por `POST /pokemons` e `GET /pokemons?trainerId=`, que continuam funcionando).
3. ✅ **`IPokeApiGateway`** com a implementação em `infrastructure/providers/`, como pede a especificação.

## Entrega 4 em relação à proposta

### Requisitos ainda não implementados

- Nenhum dos requisitos da Entrega 4 ficou pendente.

### Implementado de forma diferente da proposta

| Proposta | Como ficou | Motivo |
| -------- | ---------- | ------ |
| Node 20 no CI (material) | Node 22 no CI, no Docker e no Render | O `cockatiel` (retry/circuit breaker) exige Node 22 ou mais novo, e o Node 20 já saiu de suporte (abril de 2026) |
| `lint` e `typecheck` antes do `prisma generate` | `prisma generate` antes | O typecheck precisa dos tipos gerados pelo Prisma |
| Coverage em `src/application/useCases` | `src/application/use-cases` | Nome da pasta do projeto desde a Entrega 1 |
| Dublês `in-memory-user-repository` | `in-memory-trainer-repository` | No domínio do projeto, o usuário é o Treinador |
| Testes de integração com banco real em todos os ambientes | Em memória na máquina; PostgreSQL real no CI | `npm test` roda em segundos sem Docker; o CI garante o comportamento com o banco de verdade |

### Funcionalidades adicionais

- **Cobertura de 100%** no domínio e nos casos de uso (a meta é 80%).
- **Testes E2E além das 4 rotas pedidas**: sessão (rotação e logout), RBAC, Helmet, CORS, sanitização, token adulterado e o **429 do rate limiter**.
- **Deploy descrito como código** (`render.yaml`), com migrations aplicadas automaticamente a cada deploy.
- **`tsconfig.build.json`**: os testes passam pelo typecheck, mas nunca entram no `dist/`.
