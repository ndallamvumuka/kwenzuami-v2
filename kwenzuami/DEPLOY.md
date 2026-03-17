# KwenzuAmi — Guia de Deploy

Sem servidor local. Dois caminhos possíveis.

---

## OPÇÃO A — Railway só (mais rápido, recomendado para MVP)

Backend + Frontend no mesmo serviço Railway.
Um URL. Uma configuração. Pronto em 10 minutos.

### Pré-requisitos
- Conta em https://railway.app (gratuita)
- Conta em https://github.com (para fazer push do código)
- Projecto Supabase configurado com o schema SQL já corrido

---

### PASSO 1 — Sobe o código para o GitHub

Cria um repositório novo em github.com/new (pode ser privado).

Depois, na pasta raiz do projecto `kwenzuami/`, abre um terminal e corre:

```bash
git init
git add .
git commit -m "feat: kwenzuami mvp initial"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/kwenzuami.git
git push -u origin main
```

Se não tens git instalado, usa o GitHub Desktop: https://desktop.github.com

---

### PASSO 2 — Cria o projecto no Railway

1. Vai a https://railway.app → **Start a New Project**
2. Escolhe **Deploy from GitHub repo**
3. Autoriza o Railway a aceder ao teu GitHub
4. Selecciona o repositório `kwenzuami`
5. Railway detecta o `railway.toml` automaticamente

---

### PASSO 3 — Configura as variáveis de ambiente

No Railway, vai ao teu serviço → **Variables** → adiciona uma a uma:

```
NODE_ENV                  = production
PORT                      = 3001
SERVE_FRONTEND            = true
ANTHROPIC_API_KEY         = sk-ant-...
SUPABASE_URL              = https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY = eyJ...
RATE_LIMIT_WINDOW_MS      = 900000
RATE_LIMIT_MAX_REQUESTS   = 20
```

`SERVE_FRONTEND=true` diz ao Express para servir o frontend buildado.
`FRONTEND_URL` não é necessário neste modo — tudo é same-origin.

---

### PASSO 4 — Deploy

Railway faz deploy automático após guardar as variáveis.
Acompanha os logs em **Deployments → View Logs**.

O build faz:
1. `npm run install:all` — instala dependências de backend e frontend
2. `npm run build` — faz build do Vite para `frontend-dist/`
3. `npm start` — arranca o Express que serve API + ficheiros estáticos

---

### PASSO 5 — Verifica

Railway gera um URL automático no formato `https://kwenzuami-production.up.railway.app`.

Testa:
```
GET https://kwenzuami-production.up.railway.app/health
→ { "status": "ok", "service": "KwenzuAmi API" }
```

Se aparecer, o deploy correu. Abre o URL raiz no browser — o frontend carrega.

---

## OPÇÃO B — Railway (backend) + Vercel (frontend)

Melhor performance no frontend. Mais configuração.
Recomendado quando tiveres utilizadores reais.

### PASSO 1 — Deploy do Backend no Railway

Igual à Opção A, mas **sem** `SERVE_FRONTEND=true`.

Variáveis Railway:
```
NODE_ENV                  = production
PORT                      = 3001
ANTHROPIC_API_KEY         = sk-ant-...
SUPABASE_URL              = https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY = eyJ...
FRONTEND_URL              = https://kwenzuami.vercel.app   ← URL do Vercel (preenche depois)
RATE_LIMIT_WINDOW_MS      = 900000
RATE_LIMIT_MAX_REQUESTS   = 20
```

Anota o URL do Railway: `https://kwenzuami-production.up.railway.app`

---

### PASSO 2 — Deploy do Frontend no Vercel

1. Vai a https://vercel.com → **Add New Project**
2. Importa o mesmo repositório GitHub
3. Em **Root Directory**, define: `frontend`
4. Framework detectado automaticamente: **Vite**
5. Em **Environment Variables**, adiciona:

```
VITE_API_URL = https://kwenzuami-production.up.railway.app
```

6. Clica **Deploy**

---

### PASSO 3 — Actualiza FRONTEND_URL no Railway

Depois do Vercel gerar o URL (ex: `https://kwenzuami.vercel.app`):

1. Volta ao Railway → Variables
2. Actualiza `FRONTEND_URL` com o URL real do Vercel
3. Railway faz redeploy automático

Isto é necessário para o CORS do backend aceitar pedidos do Vercel.

---

## SUPABASE — Schema (obrigatório antes do deploy)

1. Vai a https://supabase.com → abre o teu projecto
2. No menu lateral: **SQL Editor → New Query**
3. Cola o conteúdo do ficheiro `backend/supabase_schema.sql`
4. Clica **Run**

Deve criar 4 tabelas: `users`, `sessions`, `reality_dna`, `chat_history`.

---

## VARIÁVEIS — Onde encontrar

| Variável                  | Onde encontrar                                              |
|---------------------------|-------------------------------------------------------------|
| `ANTHROPIC_API_KEY`       | https://console.anthropic.com → API Keys                   |
| `SUPABASE_URL`            | Supabase → Project Settings → API → Project URL            |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → service_role key     |

A `service_role` key tem acesso total ao DB. Nunca a expões no frontend.

---

## ESTRUTURA DE FICHEIROS (referência rápida)

```
kwenzuami/
├── package.json          ← scripts de build para Railway
├── railway.toml          ← config de deploy Railway
├── README.md
├── backend/
│   ├── package.json
│   ├── .env.example      ← copia para .env no dev local
│   ├── supabase_schema.sql
│   └── src/
│       ├── index.js      ← entry point (serve API + frontend em prod)
│       ├── lib/          ← anthropic.js · supabase.js · logger.js
│       ├── middleware/   ← rateLimiter.js · errorHandler.js
│       ├── routes/       ← auth.js · chat.js
│       └── services/     ← aiService.js · sessionService.js
└── frontend/
    ├── package.json
    ├── vite.config.js    ← build outDir: ../frontend-dist
    ├── vercel.json       ← config Vercel (só para Opção B)
    └── src/
        ├── lib/api.js    ← usa VITE_API_URL se definido
        ├── hooks/        ← useKwenzu.js (todo o estado)
        ├── pages/        ← LoginPage · DashboardPage
        └── components/   ← Sidebar · ChatWindow
```

---

## PROBLEMAS COMUNS

**Build falha no Railway com "Cannot find module"**
→ Confirma que `NODE_ENV=production` está definido nas variáveis.

**CORS error no browser**
→ `FRONTEND_URL` no Railway tem que ser exactamente o URL do Vercel, com `https://` e sem `/` no fim.

**"Supabase connection failed" nos logs**
→ A `SUPABASE_SERVICE_ROLE_KEY` está errada ou é a `anon` key. Usa a `service_role`.

**Frontend carrega mas API dá 404**
→ Na Opção B, confirma que `VITE_API_URL` no Vercel aponta para o Railway sem `/api` no fim.
O `/api` é adicionado automaticamente pelo `api.js`.

**Sessão encerrada após inactividade**
→ No free tier do Railway, o serviço dorme após 30 dias sem deploy. Faz um redeploy manual.
