### Guia de migração para multi-tenant

#### Objetivo
Adicionar isolamento por tenant sem quebrar o comportamento atual (single tenant).

#### Passo 1: Backup
```bash
pg_dump "$DATABASE_URL" > backup_before_multi_tenant.sql
```

#### Passo 2: Atualizar schema e migration
Arquivos aplicados:
- `prisma/schema.prisma`
- `prisma/migrations/add_multi_tenant/migration.sql`

#### Passo 3: Gerar cliente Prisma
```bash
npx prisma generate
```

#### Passo 4: Aplicar migração
```bash
npx prisma migrate deploy
```

#### Passo 5: Validar dados
```sql
SELECT id, slug, name FROM "Tenant";
SELECT COUNT(*) FROM "Booking" WHERE "tenantId" IS NULL;
SELECT COUNT(*) FROM "Client" WHERE "tenantId" IS NULL;
```
Esperado: um tenant `default` e contagens `0` para dados sem tenant (após backfill).

#### Passo 6: Testar rotas
- `GET /api/bookings` (retorno isolado por tenant)
- `POST /api/bookings` (cria agendamento com tenantId)
- `GET/PUT /api/whatsapp/config`
- `POST /api/whatsapp/send`

#### Rollback
1. Restaurar backup SQL gerado no passo 1.
2. Reverter arquivos de código para commit anterior.
