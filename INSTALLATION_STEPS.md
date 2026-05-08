### Instalação completa (multi-tenant + WhatsApp)

#### 1) Instalar dependências
```bash
npm install
```

#### 2) Configurar ambiente
```bash
cp .env.example .env
# edite o .env com DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET etc.
```

#### 3) Gerar Prisma Client
```bash
npx prisma generate
```

#### 4) Aplicar migração nova
```bash
npx prisma migrate deploy
# ou em dev:
# npx prisma migrate dev --name add_multi_tenant
```

#### 5) Criar tenant inicial (opcional, se não existir)
```bash
npm run tenant:create -- --slug=default --name="Tenant Padrão"
```

#### 6) Subir aplicação
```bash
npm run dev
```

#### 7) Testar WhatsApp via CLI (após configurar em /settings/whatsapp)
```bash
npm run whatsapp:test -- --tenant=default --to=11999999999 --message="Teste via CLI"
```
