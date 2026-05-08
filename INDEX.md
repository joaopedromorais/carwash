### Índice dos arquivos adicionados/atualizados (subtask multi-tenant + WhatsApp)

#### Schema e banco
- `prisma/schema.prisma`  
  Novo modelo multi-tenant (`Tenant`, `TenantWhatsAppConfig`) + `tenantId` nas tabelas existentes.
- `prisma/migrations/add_multi_tenant/migration.sql`  
  Migração SQL completa (DDL + índices + FKs + backfill para tenant default).

#### Helpers (lib)
- `lib/tenant.ts`  
  Resolução de tenant por header/subdomínio/usuário/fallback.
- `lib/prisma-tenant.ts`  
  Wrapper de Prisma com injeção automática de `tenantId` em where/create.
- `lib/whatsapp.ts`  
  Envio de mensagem via WhatsApp Cloud API por configuração do tenant.

#### APIs
- `app/api/whatsapp/config/route.ts`  
  GET/PUT para configurar credenciais WhatsApp por tenant.
- `app/api/whatsapp/send/route.ts`  
  Endpoint para envio de mensagens.
- `app/api/bookings/route.ts`  
  Atualizado para isolamento por tenant e notificação opcional por WhatsApp.

#### Middleware
- `middleware.ts`  
  Injeta e propaga `x-tenant-slug` usando header/subdomínio com fallback.

#### Frontend
- `app/settings/whatsapp/page.tsx`  
  Página de configuração WhatsApp.
- `app/settings/whatsapp/_components/whatsapp-config-form.tsx`  
  Formulário completo de credenciais.
- `app/settings/whatsapp/_components/whatsapp-test.tsx`  
  Componente para teste de envio.

#### Tipos
- `types/tenant.ts`  
  Tipos do contexto de tenant e resolução.
- `types/whatsapp.ts`  
  Tipos de payload/configuração do WhatsApp.
- `types/next-auth.d.ts`  
  Estendido com `tenantId` em sessão/JWT/user.

#### Scripts
- `scripts/create-tenant.ts`  
  CLI para criar/atualizar tenant.
- `scripts/test-whatsapp.ts`  
  CLI para testar envio WhatsApp.

#### Docs e setup
- `.env.example`  
  Variáveis necessárias.
- `INSTALLATION_STEPS.md`  
  Comandos exatos de setup.
- `MIGRATION_GUIDE.md`  
  Passo a passo de migração e validação.
- `WHATSAPP_SETUP.md`  
  Como obter credenciais na Meta.
- `README_MULTI_TENANT.md`  
  Visão arquitetural da solução.

#### Ajustes de compatibilidade
- `lib/auth.ts`  
  JWT/session com `tenantId`.
- `app/api/signup/route.ts`  
  Cria usuário associado ao tenant padrão.
- `package.json`  
  Novos scripts: `tenant:create` e `whatsapp:test`.
