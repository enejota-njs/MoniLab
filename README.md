# MoniLab

> Plataforma web para consulta pública e gestão de horários semanais de monitorias nos laboratórios e salas de aula da **UEFS** (Universidade Estadual de Feira de Santana).

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?style=flat-square&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5%2F6-3178C6?style=flat-square&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)

---

## Sobre o projeto

O **MoniLab** facilita a rotina acadêmica de estudantes e monitores na UEFS:

- **Para estudantes (acesso 100% aberto):** permite encontrar rapidamente quais monitorias estão disponíveis na semana, em qual laboratório ou sala acontecem e quem é o monitor responsável — sem precisar criar conta.
- **Para monitores (acesso autenticado):** oferece um painel para cadastrar, editar e excluir seus horários semanais (inclusive com múltiplos dias e múltiplos turnos no mesmo dia), escolhendo a partir da lista oficial de **229 locais pré-cadastrados da UEFS**.

---

## Funcionalidades

### Consulta Pública (`/`)
- Listagem de horários agrupados por dia da semana (`Segunda-feira` a `Domingo`), ordenados por horário de início.
- Destaque automático e filtro rápido para **Hoje**.
- Busca em tempo real **insensível a acentos** por disciplina, nome do monitor, laboratório, sala ou módulo.
- Filtro por tipo de espaço (**Todos**, **Laboratório** ou **Sala de aula**).
- Interface responsiva (*mobile-first*) pensada para uso tanto no computador quanto no celular.

### Área do Monitor (`/login`, `/dashboard` e `/profile`)
- **Cadastro com verificação de e-mail:** envia código numérico de **6 dígitos** (validade de 15 minutos, salvo com hash `bcryptjs`) via SMTP real (`nodemailer`) antes de liberar o acesso.
- **Autenticação JWT** (`Authorization: Bearer`) com senhas protegidas por hash (`bcryptjs`).
- **Recuperação de senha ("Esqueci minha senha"):** fluxo seguro por código de 6 dígitos enviado ao e-mail cadastrado.
- **Menu de perfil (`/profile`):** edição de nome de exibição (com renovação imediata do JWT) e alteração de senha mediante confirmação da senha atual.
- **Múltiplos dias e horários por monitoria:** uma mesma monitoria pode ter vários dias e vários turnos no mesmo dia.
- **Regras de conflito inteligentes:**
  - Bloqueia sobreposição de horários dentro da mesma monitoria **e** entre monitorias diferentes do **mesmo monitor** (`409 Conflict`).
  - Permite que **dois ou mais monitores diferentes** compartilhem o mesmo laboratório no mesmo horário.
- **Seletor inteligente dos 229 locais da UEFS** (110 laboratórios + 119 salas de aula) populados via seed idempotente.
- **Autorização por proprietário:** somente o monitor dono da monitoria pode editá-la ou excluí-la (`403 Forbidden` para terceiros).

---

## Stack Tecnológica

| Camada | Tecnologias |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, `next/font` (*Fraunces* + *Inter*) |
| **Backend** | NestJS 12 (ESM), TypeScript, TypeORM, `class-validator`, `class-transformer`, `@nestjs/jwt`, `bcryptjs`, `nodemailer` |
| **Banco de Dados** | PostgreSQL 17 (Docker Compose em dev), Migrations versionadas e Seed idempotente (`tsx`) |
| **Qualidade e Testes** | Vitest, Supertest, Oxlint, ESLint, Prettier |

---

## Arquitetura do Projeto

```text
monilab/
├── docker-compose.yml                # Container PostgreSQL 17 Alpine (desenvolvimento)
├── backend/                          # API REST (NestJS + TypeORM)
│   └── src/
│       ├── auth/                     # Registro, verificação de e-mail, login, reset de senha, perfil e JwtAuthGuard
│       ├── mail/                     # Envio de e-mails SMTP (nodemailer) com templates HTML
│       ├── database/
│       │   ├── data-source.ts        # DataSource CLI para migrations e seeds
│       │   ├── migrations/           # Histórico versionado do schema SQL
│       │   └── seeds/                # Seed idempotente + JSONs dos 229 locais da UEFS
│       ├── laboratories/             # Consulta pública de laboratórios e salas
│       ├── monitors/                 # Persistência de contas de monitores
│       └── monitorings/              # CRUD de monitorias, múltiplos horários e validação de conflitos
└── frontend/                         # Aplicação Web (Next.js App Router)
    └── src/
        ├── app/
        │   ├── page.tsx              # Home pública (/)
        │   ├── login/page.tsx        # Login, cadastro, verificação de e-mail e recuperação de senha (/login)
        │   ├── dashboard/page.tsx    # Painel "Minhas monitorias" (/dashboard)
        │   └── profile/page.tsx      # Edição de nome e troca de senha (/profile)
        ├── components/               # Topbar (com menu de conta), MonitoringCard, LocationPicker, MonitoringFormModal
        ├── lib/api.ts                # Cliente HTTP (fetch + JWT + tratamento de erros)
        └── types/monilab.ts          # Contratos TypeScript compartilhados
```

---

## Modelagem do Banco de Dados

```mermaid
erDiagram
    MONITORS ||--o{ MONITORINGS : "cadastra"
    MONITORS ||--o{ VERIFICATION_CODES : "recebe"
    LABORATORIES ||--o{ MONITORING_SCHEDULES : "recebe"
    MONITORINGS ||--|{ MONITORING_SCHEDULES : "possui"

    MONITORS {
        uuid id PK
        varchar name
        varchar email UK
        varchar password_hash
        timestamp email_verified_at "nullable"
        timestamp created_at
    }

    VERIFICATION_CODES {
        uuid id PK
        uuid monitor_id FK
        varchar code_hash
        varchar type "EMAIL_VERIFICATION | PASSWORD_RESET"
        timestamp expires_at
        timestamp used_at "nullable"
        timestamp created_at
    }

    LABORATORIES {
        uuid id PK
        varchar name
        varchar location "nullable"
        varchar type "LABORATORY | CLASSROOM | REMOTE"
        varchar university "UEFS"
        timestamp created_at
    }

    MONITORINGS {
        uuid id PK
        varchar subject
        uuid monitor_id FK
        timestamp created_at
    }

    MONITORING_SCHEDULES {
        uuid id PK
        varchar day_of_week "MONDAY..SUNDAY"
        varchar start_time "HH:mm"
        varchar end_time "HH:mm"
        uuid laboratory_id FK "nullable"
        varchar custom_location "nullable"
        uuid monitoring_id FK
    }
```

---

## Endpoints da API

Base URL padrão em desenvolvimento: `http://localhost:3001`

### Autenticação e Perfil (`/auth`)
| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Público | Inicia cadastro (`name`, `email`, `password`) e envia código de 6 dígitos por e-mail |
| `POST` | `/auth/verify-email` | Público | Valida código de 6 dígitos (`email`, `code`), ativa a conta e retorna `accessToken` + `monitor` |
| `POST` | `/auth/resend-verification` | Público | Reenvia novo código de verificação para cadastros pendentes |
| `POST` | `/auth/login` | Público | Autentica monitor verificado (`email`, `password`) e retorna `accessToken` + `monitor` |
| `POST` | `/auth/forgot-password` | Público | Envia código de 6 dígitos para recuperação de senha |
| `POST` | `/auth/reset-password` | Público | Valida código (`email`, `code`) e grava a nova senha (`newPassword`) |
| `GET` | `/auth/me` | JWT | Retorna os dados atualizados do monitor autenticado |
| `PATCH` | `/auth/profile` | JWT | Atualiza o nome do monitor e devolve um novo `accessToken` |
| `PATCH` | `/auth/password` | JWT | Altera a senha mediante confirmação da senha atual |

### Laboratórios e Salas (`/laboratories`)
| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/laboratories` | Público | Lista todos os 229 laboratórios e salas pré-cadastrados da UEFS |
| `GET` | `/laboratories/:id` | Público | Retorna os detalhes de um local por UUID |

### Monitorias (`/monitorings`)
| Método | Rota | Acesso | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/monitorings` | Público | Lista monitorias com seus horários (`?laboratoryId=` e `?dayOfWeek=` opcionais) |
| `GET` | `/monitorings/me` | JWT | Lista apenas as monitorias do monitor autenticado |
| `POST` | `/monitorings` | JWT | Cria uma monitoria com lista de horários (`schedules`) e validação de conflito |
| `PATCH` | `/monitorings/:id` | JWT (dono) | Atualiza disciplina, local e/ou horários da monitoria |
| `DELETE` | `/monitorings/:id` | JWT (dono) | Exclui a monitoria e seus horários em cascata (`204 No Content`) |

---

## Como rodar o projeto localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) (v20+)
- [Docker](https://www.docker.com/) e Docker Compose

### 1. Clonar o repositório e subir o PostgreSQL
```bash
git clone <url-do-repositorio>
cd monilab
docker compose up -d
```

### 2. Configurar e iniciar o Backend
```bash
cd backend
npm install
```

Crie o arquivo `backend/.env` baseado em `backend/.env.example`:
```env
PORT=3001
DB_HOST=localhost
DB_PORT=5433
DB_USERNAME=postgres
DB_PASSWORD=monilab_password
DB_DATABASE=monilab
JWT_SECRET=substitua_por_uma_chave_secreta_forte

# Opcional em dev (se omitido, os códigos são impressos no terminal)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seuemail@gmail.com
SMTP_PASS=sua_senha_de_app_16_letras
SMTP_FROM="MoniLab UEFS <seuemail@gmail.com>"
```

Execute as migrations, popule os laboratórios/salas da UEFS e inicie o servidor:
```bash
npm run migration:run
npm run seed:laboratories
npm run start:dev
```
A API estará disponível em `http://localhost:3001`.

### 3. Configurar e iniciar o Frontend
Em outro terminal:
```bash
cd frontend
npm install
```

Crie o arquivo `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Inicie o Next.js:
```bash
npm run dev
```
Acesse **`http://localhost:3000`** no navegador.

---

## Scripts úteis

### Backend (`backend/`)
| Comando | Descrição |
| :--- | :--- |
| `npm run start:dev` | Inicia o servidor NestJS em modo watch |
| `npm run build` | Compila o projeto TypeScript para `dist/` |
| `npm run migration:generate -- src/database/migrations/Nome` | Gera uma nova migration a partir das entidades |
| `npm run migration:run` | Executa migrations pendentes no PostgreSQL |
| `npm run migration:revert` | Reverte a última migration aplicada |
| `npm run seed:laboratories` | Popula os 229 locais da UEFS de forma idempotente |
| `npm run test` | Executa os testes unitários com Vitest |
| `npm run lint` | Executa análise estática com Oxlint |

### Frontend (`frontend/`)
| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o Next.js em modo de desenvolvimento |
| `npm run dev -- -H 0.0.0.0` | Expõe o servidor de dev na rede local (para testar no celular) |
| `npm run build` | Gera o build de produção |
| `npm run lint` | Executa o ESLint |
