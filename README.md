# OddsMatch — Comparador de Odds

Projeto completo (frontend + backend) de um comparador de odds de apostas esportivas, com autenticação, buscador de odds em cards, detector de arbitragem e calculadora.

## Estrutura
odds-comparator/
├── backend/          # API REST (Node + Express + MongoDB)
│   ├── config/       # Conexão com banco de dados
│   ├── middleware/   # Autenticação JWT
│   ├── models/       # Schema de usuário (Mongoose)
│   ├── routes/       # Rotas de auth e odds
│   ├── services/     # Cliente da OddsPapi (com cache)
│   └── server.js     # Ponto de entrada
│
└── frontend/         # SPA (React + Vite)
└── src/
├── components/  # Sidebar (colapsável), EventCard, rota protegida
├── context/     # Contexto de autenticação
├── pages/       # Login, registro, dashboard e ferramentas
├── services/    # Cliente HTTP (axios)
├── styles/      # Design tokens e CSS
└── utils/       # Formatação (moeda, etc.)

## Pré-requisitos

- Node.js 18 ou superior
- Uma instância do MongoDB — local ([mongodb-community](https://www.mongodb.com/try/download/community)) ou gratuita na nuvem via [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Uma chave de API da [OddsPapi](https://oddspapi.io/pt/account) (tem plano gratuito)

## 1. Configurar o backend

```bash
cd backend
npm install
cp .env.example .env
```

Abra o `.env` e preencha:

- `MONGODB_URI`: sua string de conexão do MongoDB
- `JWT_SECRET`: uma string aleatória longa (gere uma com `openssl rand -base64 48`)
- `ODDSPAPI_API_KEY`: sua chave da conta OddsPapi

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
4. No dashboard, os cards **"Buscador de Odds"**, **"Arbitragem"** e **"Calculadora"** estão funcionais; os demais são placeholders marcados como "Em breve"
5. A sidebar pode ser recolhida (ícone de menu no topo), mostrando só os ícones

## Sobre os dados de odds (OddsPapi)

O backend usa a [OddsPapi](https://oddspapi.io) para buscar odds reais de futebol. Sem `ODDSPAPI_API_KEY` configurada, as rotas de odds retornam erro pedindo pra configurar (não há mais fallback para dados simulados).

### Configurando as ligas e casas de apostas

Os IDs de torneio e os slugs de bookmakers são específicos da OddsPapi (números e nomes próprios dela, diferentes de outras APIs de odds). Eles ficam configurados em `backend/routes/odds.js`, nos objetos `TOURNAMENTS` e `BOOKMAKER_SLUGS`.

Para descobrir/ajustar esses valores (autenticado, com token JWT válido no header `Authorization`):

**Limitações conhecidas do plano gratuito da OddsPapi:**
- Algumas casas (ex: Betano, Superbet, Estrelabet) exigem plano pago (`RESTRICTED_ACCESS`)
- O endpoint de odds aceita apenas **1 bookmaker por chamada** no plano gratuito (parâmetro `bookmaker`, singular) — o client já faz 1 requisição por casa e junta os resultados, mas isso consome cota mais rápido conforme mais casas forem adicionadas
- Cota mensal limitada — o backend mantém um **cache em memória compartilhado** (`ODDSPAPI_CACHE_TTL_MS`, 5 min por padrão) para que múltiplos usuários/reloads não gastem cota repetidamente

## Buscador de odds (cards)

Cada evento é exibido como um card mostrando, para os resultados possíveis (casa/empate/fora), qual bookmaker paga a melhor odd e quanto apostar em cada uma para obter o mesmo retorno independente do resultado — junto com a conversão (soma das probabilidades implícitas) e o lucro projetado para o valor investido informado no topo da página.

## Segurança implementada

- Senhas nunca são armazenadas em texto puro (hash com `bcrypt`, salt rounds 12)
- Tokens JWT com expiração configurável, nunca expostos em mensagens de erro
- Rate limiting nas rotas de autenticação (20 tentativas / 15 min) e nas rotas de odds (30 req/min) para dificultar força bruta e abuso de cota
- `helmet()` ativo para headers de segurança HTTP (remove `X-Powered-By`, adiciona proteções padrão)
- CORS restrito à origem do frontend, sem `credentials` desnecessário (autenticação é via header `Authorization`, não cookies)
- Validação de entrada em todos os endpoints (`express-validator`)
- Mensagens de erro genéricas voltando ao cliente — detalhes completos de erro ficam só no log do servidor, nunca na resposta HTTP
- `.env` fora do controle de versão (`.gitignore`)

## Próximos passos sugeridos

- Adicionar recuperação de senha por email (o link "Esqueci minha senha" já existe no frontend, mas a rota ainda não foi implementada)
- Persistir as odds no MongoDB em vez de mantê-las em memória
- Adicionar testes automatizados (ex: Vitest no frontend, Jest + Supertest no backend)
- Configurar HTTPS e variáveis de ambiente de produção antes de publicar
- Avaliar planos pagos da OddsPapi se a cobertura de bookmakers brasileiros for essencial