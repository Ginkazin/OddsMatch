# OddsMatch — Comparador de Odds

Projeto completo (frontend + backend) de um comparador de odds de apostas esportivas, com autenticação, buscador de odds, detector de arbitragem e calculadora.

## Estrutura

```
odds-comparator/
├── backend/          # API REST (Node + Express + MongoDB)
│   ├── config/       # Conexão com banco de dados
│   ├── middleware/   # Autenticação JWT
│   ├── models/       # Schema de usuário (Mongoose)
│   ├── routes/       # Rotas de auth e odds
│   └── server.js     # Ponto de entrada
│
└── frontend/         # SPA (React + Vite)
    └── src/
        ├── components/  # Sidebar, rota protegida
        ├── context/     # Contexto de autenticação
        ├── pages/       # Login, registro, dashboard e ferramentas
        ├── services/    # Cliente HTTP (axios)
        └── styles/      # Design tokens e CSS
```

## Pré-requisitos

- Node.js 18 ou superior
- Uma instância do MongoDB — local ([mongodb-community](https://www.mongodb.com/try/download/community)) ou gratuita na nuvem via [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

## 1. Configurar o backend

```bash
cd backend
npm install
cp .env.example .env
```

Abra o `.env` e preencha:

- `MONGODB_URI`: sua string de conexão do MongoDB
- `JWT_SECRET`: uma string aleatória longa (gere uma com `openssl rand -base64 48`)

Depois, rode:

```bash
npm run dev
```

A API sobe em `http://localhost:5000`. Teste com `curl http://localhost:5000/api/health` — deve retornar `{"status":"ok", ...}`.

## 2. Configurar o frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

O app abre em `http://localhost:5173`. O Vite já está configurado para redirecionar chamadas `/api/*` para o backend na porta 5000 (veja `vite.config.js`).

## 3. Usando o app

1. Acesse `http://localhost:5173` → você será redirecionado para `/login`
2. Clique em **"Criar uma conta"** e cadastre-se (nome, email, senha com 8+ caracteres)
3. Você será logado automaticamente e levado ao dashboard
4. No dashboard, os cards **"Buscador de Odds"**, **"Arbitragem"** e **"Calculadora"** estão funcionais; os demais são placeholders marcados como "Em breve", assim como no protótipo de referência

## Sobre os dados de odds

O backend suporta dois modos, alternados automaticamente:

- **Sem `ODDS_API_KEY` no `.env`**: usa dados simulados (gerados aleatoriamente), bom para desenvolver sem gastar cota.
- **Com `ODDS_API_KEY` configurada**: busca odds reais da [The Odds API](https://the-odds-api.com/) (mercado h2h / moneyline).

### Configurando a The Odds API

1. Pegue sua chave gratuita em https://the-odds-api.com/ (o plano free dá 500 requisições/mês)
2. No `backend/.env`, preencha:
   ```
   ODDS_API_KEY=sua_chave_aqui
   ODDS_API_REGION=eu
   ODDS_CACHE_TTL_MS=300000
   ```
3. Reinicie o backend (`npm run dev`)

**Sobre a cota gratuita**: o backend mantém um **cache em memória compartilhado** (`backend/services/oddsApiClient.js`) — a primeira pessoa que acessa uma página busca da API real, e todo mundo que acessar nos próximos `ODDS_CACHE_TTL_MS` milissegundos (5 min por padrão) recebe o dado já em cache, sem gastar cota extra. Aumente esse valor se quiser economizar mais.

Os esportes consultados por padrão estão em `DEFAULT_SPORT_KEYS` dentro de `backend/routes/odds.js` (atualmente Brasileirão, Premier League e NBA). Para ver todos os `sport_key` disponíveis na sua conta, chame `GET /api/odds/tools/available-sports` (autenticado) depois de configurar a chave.

**Limitação atual**: a The Odds API não tem uma cobertura própria de casas de apostas brasileiras regulamentadas (Bet365, Betano, KTO etc. aparecem dependendo da região/mercado, mas não é garantido). O parâmetro `ODDS_API_REGION` (`us`, `uk`, `au`, `eu`) determina quais bookmakers aparecem — `eu` costuma trazer mais opções relevantes, mas vale testar `uk` também.

## Segurança implementada

- Senhas nunca são armazenadas em texto puro (hash com `bcrypt`, salt rounds 12)
- Tokens JWT com expiração configurável
- Rate limiting nas rotas de autenticação (20 tentativas / 15 min) para dificultar força bruta
- Validação de entrada em todos os endpoints (`express-validator`)
- Mensagens de erro de login genéricas (não revelam se o email existe)

## Próximos passos sugeridos

- Adicionar recuperação de senha por email (o link "Esqueci minha senha" já existe no frontend, mas a rota ainda não foi implementada)
- Persistir as odds no MongoDB em vez de mantê-las em memória
- Adicionar testes automatizados (ex: Vitest no frontend, Jest + Supertest no backend)
- Configurar HTTPS e variáveis de ambiente de produção antes de publicar
