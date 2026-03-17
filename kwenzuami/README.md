# KwenzuAmi — Filtro de Realidade
> SaaS MVP · Dark Industrial · Mercados Emergentes

---

## O QUE É

KwenzuAmi é um filtro de realidade para empreendedores em Luanda e Angola.
Não é um chatbot motivacional. É um diagnóstico clínico de ideias de negócio.

A IA testa lógica, detecta delírio, identifica falhas e — se a ideia aguentar — traça um mapa de guerra real.

---

## ARQUITECTURA

```
kwenzuami/
├── backend/                    # Node.js + Express
│   ├── src/
│   │   ├── index.js            # Entry point + boot
│   │   ├── lib/
│   │   │   ├── anthropic.js    # Claude client + system prompt
│   │   │   ├── supabase.js     # DB client
│   │   │   └── logger.js       # Winston structured logs
│   │   ├── middleware/
│   │   │   ├── rateLimiter.js  # 3 levels: global / chat / auth
│   │   │   └── errorHandler.js # Centralised error + async wrapper
│   │   ├── routes/
│   │   │   ├── auth.js         # POST /api/auth/login + /session
│   │   │   └── chat.js         # POST /api/chat + GET history/dna
│   │   └── services/
│   │       ├── sessionService.js # All Supabase operations
│   │       └── aiService.js      # Anthropic call + JSON parsing
│   ├── supabase_schema.sql     # Run once in Supabase SQL Editor
│   └── .env.example
│
└── frontend/                   # React (Vite) + Tailwind
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx             # Phase routing: auth | chat
    │   ├── hooks/
    │   │   └── useKwenzu.js    # All state: login, send, newRoute
    │   ├── lib/
    │   │   └── api.js          # Axios client: authAPI + chatAPI
    │   ├── pages/
    │   │   ├── LoginPage.jsx   # Phone-based auth screen
    │   │   └── DashboardPage.jsx
    │   └── components/
    │       ├── Sidebar.jsx     # DNA, delirium bar, phases, war map
    │       └── ChatWindow.jsx  # Messages + input
    └── index.html
```

---

## STACK

| Camada     | Tecnologia                        |
|------------|-----------------------------------|
| Frontend   | React 18 + Vite + Tailwind CSS    |
| Backend    | Node.js + Express (ESM)           |
| IA         | Claude claude-sonnet-4-20250514 via Anthropic SDK |
| Base dados | Supabase (PostgreSQL)             |
| Auth       | Phone number → UUID session       |
| Logs       | Winston (console + ficheiros)     |
| Rate limit | express-rate-limit (3 níveis)     |

---

## SCHEMA SUPABASE

```sql
users         (id, phone_number, created_at)
sessions      (id, user_id, status, created_at)
reality_dna   (id, session_id, delirium_level, braking_points, action_anchor, fase, aprovado, updated_at)
chat_history  (id, session_id, role, content, timestamp)
```

Corre `backend/supabase_schema.sql` no SQL Editor do Supabase. Só uma vez.

---

## SETUP — PASSO A PASSO

### 1. Supabase
1. Cria projecto em https://supabase.com
2. Vai a SQL Editor → cola o conteúdo de `supabase_schema.sql` → Run
3. Copia `Project URL` e `service_role` key (Settings → API)

### 2. Backend

```bash
cd backend
cp .env.example .env
# Preenche .env com as tuas keys
npm install
npm run dev
```

O servidor sobe em `http://localhost:3001`.
Verifica com: `curl http://localhost:3001/health`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`.
O Vite faz proxy de `/api` para `localhost:3001` automaticamente.

---

## VARIÁVEIS DE AMBIENTE (backend/.env)

```env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

ANTHROPIC_API_KEY=sk-ant-...
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=20
```

---

## FLUXO DE DADOS

```
User digita mensagem
        ↓
POST /api/chat  { session_id, message }
        ↓
[Backend]
  1. Valida input (Zod)
  2. Verifica sessão (Supabase)
  3. Carrega DNA + histórico em paralelo
  4. Guarda mensagem do user
  5. Chama Claude com contexto DNA
  6. Parseia JSON da resposta
  7. Guarda resposta + actualiza DNA (paralelo)
  8. Retorna { mensagem, dna }
        ↓
[Frontend]
  - Adiciona mensagem ao chat
  - Actualiza Sidebar com novo DNA
  - Barra de delírio anima
```

---

## RATE LIMITING

| Endpoint       | Limite         | Janela   |
|----------------|---------------|----------|
| Global         | 100 req        | 15 min   |
| POST /api/chat | 20 mensagens   | 15 min   |
| POST /api/auth | 10 tentativas  | 1 hora   |

Chave de rate limit do chat: `session_id` (não IP), para não penalizar utilizadores em redes partilhadas (comum em Luanda).

---

## LOGS

Os logs ficam em `backend/logs/`:
- `error.log` — apenas erros (máx 5MB × 3 ficheiros)
- `combined.log` — tudo (máx 10MB × 5 ficheiros)

Em produção, muda `NODE_ENV=production` para desligar logs de debug.

---

## PRÓXIMOS PASSOS (Roadmap)

### Fase 2 — Monetização
- [ ] Plano gratuito: 5 sessões/mês
- [ ] Plano Pro: sessões ilimitadas + histórico completo
- [ ] Integração Multicaixa Express / Unitel Money

### Fase 3 — Produto
- [ ] OTP por SMS (Africa's Talking — opera em Angola)
- [ ] Dashboard de admin: métricas de delírio por utilizador
- [ ] Export PDF do diagnóstico final
- [ ] PWA para funcionar com net instável (service workers)

### Fase 4 — Escala
- [ ] Deploy: Railway (backend) + Vercel (frontend)
- [ ] CDN para Luanda (Cloudflare)
- [ ] Suporte multilingue: Português + Kimbundu

---

## DECISÕES DE ARQUITECTURA

**Por que phone auth e não email?**
Em Luanda, penetração de smartphone > email activo. Reduz fricção no onboarding.

**Por que service_role no backend e não anon key?**
O backend é o único ponto de acesso ao DB. RLS activa como rede de segurança, mas o controlo real é feito no Express.

**Por que session_id como chave de rate limit no chat?**
IPs em Angola são frequentemente partilhados (CGNAT das operadoras). Limitar por IP penalizaria múltiplos utilizadores legítimos.

**Por que não streaming da resposta da IA?**
Para MVP, a resposta completa + actualização atómica do DNA é mais simples e robusta. Streaming pode ser adicionado na Fase 2 com SSE.
