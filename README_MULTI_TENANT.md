### Arquitetura Multi-tenant + WhatsApp

#### Estratégia aplicada
- **Detecção de tenant**: subdomínio (`tenant.seudominio.com`) + header `x-tenant-slug`.
- **Fallback**: usuário logado (`session.user.tenantId`) e tenant padrão `default`.
- **Isolamento de dados**: `tenantId` em tabelas principais + wrapper `getTenantPrisma`.
- **Mensageria**: WhatsApp Cloud API oficial (Meta), com config por tenant.

#### Fluxo de resolução de tenant
1. Middleware identifica slug por header/subdomínio.
2. Middleware injeta `x-tenant-slug` na requisição.
3. API chama `resolveTenantContext`.
4. API usa `getTenantPrisma(tenantId)` para consultas e mutações tenant-aware.

#### Estrutura de dados nova
- `Tenant`
- `TenantWhatsAppConfig`
- `tenantId` em: `User`, `Account`, `Session`, `VerificationToken`, `Client`, `Service`, `Booking`, `Settings`.

#### APIs novas
- `GET/PUT /api/whatsapp/config`
- `POST /api/whatsapp/send`

#### API atualizada
- `GET/POST /api/bookings` (agora com escopo por tenant)

#### Compatibilidade
- Mantida para cenário atual via tenant padrão.
- Migração backfilla dados existentes para `default`.
