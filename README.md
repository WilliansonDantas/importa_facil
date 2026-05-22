# ImportaFácil — Calculadora Inteligente de Importação EUA → Brasil

> Projeto Integrador · UNIFACISA · Análise e Desenvolvimento de Sistemas  
> Aluno: José Willianson Santos Dantas · Matrícula: 2415050060  
> Professor: Jeremias Araújo · 2026

---

## Stack Tecnológico

| Camada      | Tecnologia                                      |
|-------------|-------------------------------------------------|
| Frontend    | React 18 + TypeScript + Vite + Tailwind CSS     |
| Backend     | Node.js + Express + TypeScript + Prisma ORM     |
| Banco       | PostgreSQL 16                                   |
| Auth        | JWT + bcrypt (salt 12 rounds)                   |
| API Câmbio  | AwesomeAPI (economia.awesomeapi.com.br)          |
| DevOps      | Docker + Docker Compose                         |
| Testes      | Jest + Supertest                                |

---

## Funcionalidades Implementadas

- ✅ Cadastro e autenticação de usuários (JWT)
- ✅ Calculadora de importação com câmbio em tempo real
- ✅ Cálculo de II (0% / 20% / 60%), ICMS (20%), IOF (0,38%) e taxa de despacho postal
- ✅ Suporte a Regime Padrão e Remessa Conforme
- ✅ Comparativo de preço com mercado brasileiro
- ✅ Histórico de simulações no dashboard
- ✅ Gráfico de histórico de câmbio USD/BRL
- ✅ Alertas de variação cambial
- ✅ Interface dark mode responsiva
- ✅ Rate limiting e segurança com Helmet

---

## Como Rodar

### Pré-requisitos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado

### 1. Via Docker Compose (recomendado)

```bash
# Na raiz do projeto
docker-compose up --build
```

- Frontend: http://localhost:5173  
- Backend API: http://localhost:3333  
- Health check: http://localhost:3333/health

### 2. Desenvolvimento Local (sem Docker)

**Pré-requisitos:** Node.js 20+, PostgreSQL rodando

```bash
# 1. Backend
cd backend
cp .env.example .env
# Editar .env com sua DATABASE_URL
npm install
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts
npm run dev

# 2. Frontend (em outro terminal)
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:5173  
- Backend: http://localhost:3333

---

## Estrutura do Projeto

```
importa_facil_teste/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Modelos do banco de dados
│   │   └── seed.ts            # Seed com regras tributárias
│   ├── src/
│   │   ├── config/            # Configuração Prisma
│   │   ├── controllers/       # auth, calculation, user
│   │   ├── middleware/        # auth JWT, error handler
│   │   ├── routes/            # auth, calculation, user
│   │   ├── services/          # exchange, tax, calculation
│   │   ├── types/             # Interfaces TypeScript
│   │   └── index.ts           # Entry point Express
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/               # client axios, auth, calculation
│   │   ├── components/        # Layout, Calculator, UI
│   │   ├── pages/             # Home, Calculate, Result, Dashboard, Login, Register
│   │   ├── store/             # Zustand (auth, calculation)
│   │   ├── types/             # Interfaces TypeScript
│   │   └── utils/             # formatadores BRL/USD
│   └── Dockerfile
└── docker-compose.yml
```

---

## API Endpoints

| Método | Rota                          | Auth | Descrição                        |
|--------|-------------------------------|------|----------------------------------|
| POST   | /api/auth/register            | —    | Cadastro de usuário              |
| POST   | /api/auth/login               | —    | Login (retorna JWT)              |
| GET    | /api/auth/me                  | ✅   | Dados do usuário logado          |
| POST   | /api/calculate                | Opc  | Calcular importação              |
| GET    | /api/exchange-rate            | —    | Câmbio atual USD/BRL             |
| GET    | /api/exchange-rate/history    | —    | Histórico de câmbio              |
| GET    | /api/user/history             | ✅   | Histórico de simulações          |
| DELETE | /api/user/history/:id         | ✅   | Deletar simulação                |
| GET    | /api/user/alerts              | ✅   | Alertas de câmbio                |
| POST   | /api/user/alerts              | ✅   | Criar alerta de câmbio           |
| DELETE | /api/user/alerts/:id          | ✅   | Deletar alerta                   |

---

## Regras Tributárias Implementadas

| Regime           | Faixa            | II   | ICMS | IOF    | Taxa Postal |
|------------------|------------------|------|------|--------|-------------|
| Remessa Conforme | ≤ USD 50         | 0%   | 20%  | 0,38%  | R$ 0        |
| Remessa Conforme | USD 50–3000      | 20%  | 20%  | 0,38%  | R$ 15       |
| Padrão           | ≤ USD 50         | 0%   | 20%  | 0,38%  | R$ 0        |
| Padrão           | USD 50–3000      | 60%  | 20%  | 0,38%  | R$ 15       |

> ICMS calculado por dentro: `base_icms = (produto + II + frete) / (1 - 0.20)`
