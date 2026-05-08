# 🚗 Guia de Instalação Local — AutoWash (Car Wash System)

> Guia completo para baixar, configurar e rodar o sistema localmente na sua máquina.

---

## 📥 1. Baixar do GitHub

### Primeira vez (clonar o repositório)

```bash
git clone https://github.com/joaopedromorais/carwash.git
cd carwash
```

### Já tem o repositório? (atualizar)

```bash
cd carwash
git pull origin main
```

---

## 📦 2. Instalar dependências

```bash
npm install
```

> ⚠️ Se der erro de compatibilidade, use:
> ```bash
> npm install --legacy-peer-deps
> ```

---

## ⚙️ 3. Configurar variáveis de ambiente (.env)

Copie o arquivo de exemplo:

```bash
cp .env.example .env
```

Abra o arquivo `.env` no seu editor e preencha:

```env
# ═══════════════════════════════════════════════════════════════
# 🔗 BANCO DE DADOS (Supabase PostgreSQL)
# ═══════════════════════════════════════════════════════════════

# URL de conexão via Pooler (usada pelo Prisma em runtime)
# Substitua USER, PASSWORD e HOST pelos seus dados do Supabase
DATABASE_URL="postgresql://postgres.XXXXX:SUA_SENHA@aws-0-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require"

# URL de conexão direta (usada pelo Prisma para migrations)
# Mesma coisa, mas porta 5432 (sem pooler)
DIRECT_URL="postgresql://postgres.XXXXX:SUA_SENHA@aws-0-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require"

# ═══════════════════════════════════════════════════════════════
# 🔐 AUTENTICAÇÃO (NextAuth.js)
# ═══════════════════════════════════════════════════════════════

# URL base do seu app (mude a porta se necessário)
NEXTAUTH_URL="http://localhost:3000"

# Segredo para assinar tokens — gere um com:
#   openssl rand -base64 32
NEXTAUTH_SECRET="COLE_AQUI_UM_SEGREDO_ALEATORIO"

# ═══════════════════════════════════════════════════════════════
# 🏢 MULTI-TENANT (padrões)
# ═══════════════════════════════════════════════════════════════

# Slug e nome do tenant padrão (criado automaticamente)
DEFAULT_TENANT_SLUG="default"
DEFAULT_TENANT_NAME="Minha Empresa"

# ═══════════════════════════════════════════════════════════════
# ☁️ AWS S3 (opcional — para upload de logos na nuvem)
# ═══════════════════════════════════════════════════════════════

# Se não configurar, o sistema usa upload local em /public/uploads/
AWS_REGION="us-east-1"
AWS_BUCKET_NAME=""
AWS_FOLDER_PREFIX="carwash/"
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
```

### 📋 Onde encontrar os dados do Supabase?

1. Acesse [supabase.com](https://supabase.com) → seu projeto
2. Vá em **Settings** → **Database**
3. Copie a **Connection string** (URI) — seção "Connection Pooling"
4. Substitua `[YOUR-PASSWORD]` pela senha do banco

---

## 🗄️ 4. Configurar o banco de dados

### Opção A: Aplicar migration via Prisma (recomendado)

```bash
# Gerar o client do Prisma
npx prisma generate

# Aplicar a migration no banco
npx prisma migrate deploy
```

### Opção B: Aplicar SQL manualmente (se a Opção A falhar)

Conecte no banco via `psql`:

```bash
psql "SUA_DATABASE_URL_AQUI"
```

Depois cole o conteúdo do arquivo `prisma/migrations/add_multi_tenant/migration.sql`.

### Opção C: Push direto (desenvolvimento rápido)

```bash
npx prisma db push
```

> ℹ️ O `db push` sincroniza o schema sem criar arquivos de migration. Bom para dev, não recomendado para produção.

---

## 🌱 5. Popular dados iniciais (Seed)

Para criar o usuário padrão e o tenant inicial:

```bash
npx prisma db seed
```

Ou, se preferir criar o tenant manualmente:

```bash
npm run tenant:create -- --slug=default --name="Minha Empresa"
```

---

## 🚀 6. Iniciar o servidor

```bash
npm run dev
```

O servidor vai iniciar em **http://localhost:3000** (ou porta 3001 se a 3000 estiver ocupada).

Abra no navegador:

```
http://localhost:3000
```

---

## 🔑 7. Primeiro acesso

### Login padrão

| Campo | Valor |
|-------|-------|
| **Email** | `john@doe.com` |
| **Senha** | `johndoe123` |

> ⚠️ Este é o usuário criado pelo seed. **Troque a senha** ou crie um novo usuário em produção.

### Primeiros passos após o login

1. **Dashboard** — Visão geral do sistema
2. **Configurações** — Altere o nome da empresa e a cor principal
3. **Serviços** — Cadastre os serviços oferecidos (ex: Lavagem Simples, Polimento)
4. **Clientes** — Cadastre seus clientes
5. **Agendamentos** — Crie agendamentos vinculando cliente + serviço

---

## 📱 8. Configurar WhatsApp (opcional)

O sistema suporta envio de mensagens via WhatsApp Cloud API (Meta).

### Configuração rápida

1. Acesse **Configurações** no menu lateral
2. Vá para a página de WhatsApp em `/settings/whatsapp`
3. Preencha as credenciais obtidas no [Meta for Developers](https://developers.facebook.com)

### Guia detalhado

Consulte o arquivo **[WHATSAPP_SETUP.md](./WHATSAPP_SETUP.md)** para instruções passo a passo de como:
- Criar um app no Meta for Developers
- Obter Phone Number ID e Access Token
- Configurar webhook
- Testar envio de mensagens

### Testar via terminal

```bash
npm run whatsapp:test -- --tenant=default --to=5511999999999 --message="Teste de envio"
```

---

## 🏗️ 9. Estrutura do projeto

```
carwash/
├── app/                    # Páginas e rotas (Next.js App Router)
│   ├── api/                # API Routes (bookings, signup, whatsapp)
│   ├── dashboard/          # Página do dashboard
│   ├── clients/            # Gestão de clientes
│   ├── services/           # Gestão de serviços
│   ├── bookings/           # Agendamentos
│   ├── settings/           # Configurações + WhatsApp
│   └── login/              # Tela de login
├── components/             # Componentes reutilizáveis (UI)
├── lib/                    # Utilitários (auth, prisma, tenant, whatsapp)
├── prisma/                 # Schema do banco e migrations
├── scripts/                # Scripts CLI (criar tenant, testar whatsapp)
├── types/                  # Tipos TypeScript
├── public/                 # Arquivos estáticos e uploads locais
└── .env.example            # Modelo de variáveis de ambiente
```

---

## 🛠️ 10. Comandos úteis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera build de produção |
| `npm run start` | Inicia servidor de produção (após build) |
| `npx prisma studio` | Abre interface visual do banco de dados |
| `npx prisma generate` | Regenera o client do Prisma |
| `npx prisma migrate deploy` | Aplica migrations pendentes |
| `npx prisma db push` | Sincroniza schema (dev) |
| `npm run tenant:create -- --slug=X --name="Y"` | Cria novo tenant |
| `npm run whatsapp:test -- --tenant=X --to=NUM --message="MSG"` | Testa WhatsApp |

---

## ❓ Solução de problemas

### Erro: `@prisma/client did not initialize yet`

```bash
npx prisma generate
```

### Erro: `prisma db push` trava / timeout

- Verifique se a `DATABASE_URL` está correta
- Confirme que o banco Supabase está ativo
- Verifique se seu IP tem acesso (Supabase → Settings → Network Restrictions)

### Erro: `npm install` falha com conflitos

```bash
npm install --legacy-peer-deps
```

### Porta 3000 já em uso

O Next.js tentará automaticamente a porta 3001. Ou force:

```bash
npx next dev -p 3001
```

### Caracteres estranhos (encoding) na interface

Verifique se seu terminal e editor usam **UTF-8**. O sistema usa caracteres acentuados em português.

---

## 📚 Documentação adicional

- **[WHATSAPP_SETUP.md](./WHATSAPP_SETUP.md)** — Configuração detalhada do WhatsApp
- **[README_MULTI_TENANT.md](./README_MULTI_TENANT.md)** — Arquitetura multi-tenant
- **[MIGRATION_GUIDE.md](./MIGRATION_GUIDE.md)** — Guia de migração do banco
- **[INSTALLATION_STEPS.md](./INSTALLATION_STEPS.md)** — Passos rápidos de instalação

---

> 💡 **Dica**: Use `npx prisma studio` para visualizar e editar dados diretamente no banco pelo navegador!
