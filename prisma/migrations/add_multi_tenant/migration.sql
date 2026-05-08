-- Multi-tenant base structure + WhatsApp config
-- Compatible migration: keeps existing behavior and adds tenant fields as nullable

-- 1) Core tenant table
CREATE TABLE IF NOT EXISTS "Tenant" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "domain" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Tenant_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Tenant_slug_key" ON "Tenant"("slug");
CREATE INDEX IF NOT EXISTS "Tenant_slug_idx" ON "Tenant"("slug");

-- 2) WhatsApp config per tenant (1:1)
CREATE TABLE IF NOT EXISTS "TenantWhatsAppConfig" (
  "id" TEXT NOT NULL,
  "tenantId" TEXT NOT NULL,
  "phoneNumberId" TEXT NOT NULL,
  "businessAccountId" TEXT,
  "accessToken" TEXT NOT NULL,
  "verifyToken" TEXT,
  "appSecret" TEXT,
  "apiVersion" TEXT NOT NULL DEFAULT 'v20.0',
  "webhookUrl" TEXT,
  "defaultCountryCode" TEXT NOT NULL DEFAULT '55',
  "enabled" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TenantWhatsAppConfig_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "TenantWhatsAppConfig_tenantId_key" ON "TenantWhatsAppConfig"("tenantId");
CREATE INDEX IF NOT EXISTS "TenantWhatsAppConfig_tenantId_idx" ON "TenantWhatsAppConfig"("tenantId");
CREATE INDEX IF NOT EXISTS "TenantWhatsAppConfig_enabled_idx" ON "TenantWhatsAppConfig"("enabled");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'TenantWhatsAppConfig_tenantId_fkey'
  ) THEN
    ALTER TABLE "TenantWhatsAppConfig"
      ADD CONSTRAINT "TenantWhatsAppConfig_tenantId_fkey"
      FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- 3) Add tenantId columns to all existing tables
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "tenantId" TEXT;
ALTER TABLE "Account" ADD COLUMN IF NOT EXISTS "tenantId" TEXT;
ALTER TABLE "Session" ADD COLUMN IF NOT EXISTS "tenantId" TEXT;
ALTER TABLE "VerificationToken" ADD COLUMN IF NOT EXISTS "tenantId" TEXT;
ALTER TABLE "Client" ADD COLUMN IF NOT EXISTS "tenantId" TEXT;
ALTER TABLE "Service" ADD COLUMN IF NOT EXISTS "tenantId" TEXT;
ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "tenantId" TEXT;
ALTER TABLE "Settings" ADD COLUMN IF NOT EXISTS "tenantId" TEXT;

-- 4) Create indexes
CREATE INDEX IF NOT EXISTS "User_tenantId_idx" ON "User"("tenantId");
CREATE INDEX IF NOT EXISTS "Account_tenantId_idx" ON "Account"("tenantId");
CREATE INDEX IF NOT EXISTS "Session_tenantId_idx" ON "Session"("tenantId");
CREATE INDEX IF NOT EXISTS "VerificationToken_tenantId_idx" ON "VerificationToken"("tenantId");
CREATE INDEX IF NOT EXISTS "Client_tenantId_idx" ON "Client"("tenantId");
CREATE INDEX IF NOT EXISTS "Service_tenantId_idx" ON "Service"("tenantId");
CREATE INDEX IF NOT EXISTS "Booking_tenantId_idx" ON "Booking"("tenantId");
CREATE INDEX IF NOT EXISTS "Settings_tenantId_idx" ON "Settings"("tenantId");
CREATE UNIQUE INDEX IF NOT EXISTS "Settings_tenantId_key" ON "Settings"("tenantId");

-- 5) Foreign keys to Tenant
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'User_tenantId_fkey') THEN
    ALTER TABLE "User"
      ADD CONSTRAINT "User_tenantId_fkey"
      FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Account_tenantId_fkey') THEN
    ALTER TABLE "Account"
      ADD CONSTRAINT "Account_tenantId_fkey"
      FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Session_tenantId_fkey') THEN
    ALTER TABLE "Session"
      ADD CONSTRAINT "Session_tenantId_fkey"
      FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'VerificationToken_tenantId_fkey') THEN
    ALTER TABLE "VerificationToken"
      ADD CONSTRAINT "VerificationToken_tenantId_fkey"
      FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Client_tenantId_fkey') THEN
    ALTER TABLE "Client"
      ADD CONSTRAINT "Client_tenantId_fkey"
      FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Service_tenantId_fkey') THEN
    ALTER TABLE "Service"
      ADD CONSTRAINT "Service_tenantId_fkey"
      FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Booking_tenantId_fkey') THEN
    ALTER TABLE "Booking"
      ADD CONSTRAINT "Booking_tenantId_fkey"
      FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Settings_tenantId_fkey') THEN
    ALTER TABLE "Settings"
      ADD CONSTRAINT "Settings_tenantId_fkey"
      FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- 6) Seed/fallback default tenant and attach existing records
INSERT INTO "Tenant" ("id", "name", "slug", "domain", "isActive", "createdAt", "updatedAt")
VALUES ('tenant_default', 'Tenant Padrão', 'default', NULL, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;

WITH default_tenant AS (
  SELECT "id" FROM "Tenant" WHERE "slug" = 'default' LIMIT 1
)
UPDATE "User" u
SET "tenantId" = dt."id"
FROM default_tenant dt
WHERE u."tenantId" IS NULL;

WITH default_tenant AS (
  SELECT "id" FROM "Tenant" WHERE "slug" = 'default' LIMIT 1
)
UPDATE "Account" a
SET "tenantId" = dt."id"
FROM default_tenant dt
WHERE a."tenantId" IS NULL;

WITH default_tenant AS (
  SELECT "id" FROM "Tenant" WHERE "slug" = 'default' LIMIT 1
)
UPDATE "Session" s
SET "tenantId" = dt."id"
FROM default_tenant dt
WHERE s."tenantId" IS NULL;

WITH default_tenant AS (
  SELECT "id" FROM "Tenant" WHERE "slug" = 'default' LIMIT 1
)
UPDATE "VerificationToken" vt
SET "tenantId" = dt."id"
FROM default_tenant dt
WHERE vt."tenantId" IS NULL;

WITH default_tenant AS (
  SELECT "id" FROM "Tenant" WHERE "slug" = 'default' LIMIT 1
)
UPDATE "Client" c
SET "tenantId" = dt."id"
FROM default_tenant dt
WHERE c."tenantId" IS NULL;

WITH default_tenant AS (
  SELECT "id" FROM "Tenant" WHERE "slug" = 'default' LIMIT 1
)
UPDATE "Service" s
SET "tenantId" = dt."id"
FROM default_tenant dt
WHERE s."tenantId" IS NULL;

WITH default_tenant AS (
  SELECT "id" FROM "Tenant" WHERE "slug" = 'default' LIMIT 1
)
UPDATE "Booking" b
SET "tenantId" = dt."id"
FROM default_tenant dt
WHERE b."tenantId" IS NULL;

WITH default_tenant AS (
  SELECT "id" FROM "Tenant" WHERE "slug" = 'default' LIMIT 1
)
UPDATE "Settings" s
SET "tenantId" = dt."id"
FROM default_tenant dt
WHERE s."tenantId" IS NULL;
