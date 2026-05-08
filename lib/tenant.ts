import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import type { TenantContext, TenantResolverOptions } from '@/types/tenant';

const DEFAULT_TENANT_SLUG = process.env.DEFAULT_TENANT_SLUG ?? 'default';
const DEFAULT_TENANT_NAME = process.env.DEFAULT_TENANT_NAME ?? 'Tenant Padrão';

function normalizeHost(rawHost?: string | null) {
  if (!rawHost) return '';
  return rawHost.trim().toLowerCase().split(':')[0];
}

export function extractTenantSlugFromHost(host?: string | null): string | null {
  const normalized = normalizeHost(host);
  if (!normalized) return null;

  if (normalized === 'localhost' || normalized === '127.0.0.1') {
    return null;
  }

  const parts = normalized.split('.').filter(Boolean);
  if (parts.length < 3) return null;

  const subdomain = parts[0];
  if (!subdomain || subdomain === 'www') return null;

  return subdomain;
}

export function getTenantSlugFromRequest(request: NextRequest): string | null {
  const explicitSlug = request.headers.get('x-tenant-slug');
  if (explicitSlug) return explicitSlug.trim().toLowerCase();

  const host = request.headers.get('host');
  return extractTenantSlugFromHost(host);
}

export async function ensureTenantBySlug(slug: string) {
  const db = prisma as any;
  const normalizedSlug = slug.trim().toLowerCase();

  if (!normalizedSlug) {
    throw new Error('Tenant slug inválido');
  }

  const existing = await db.tenant.findUnique({
    where: { slug: normalizedSlug },
  });

  if (existing) return existing;

  return db.tenant.create({
    data: {
      slug: normalizedSlug,
      name: normalizedSlug === DEFAULT_TENANT_SLUG ? DEFAULT_TENANT_NAME : normalizedSlug,
      isActive: true,
    },
  });
}

export async function resolveTenantContext(
  request: NextRequest,
  options: TenantResolverOptions = {},
): Promise<TenantContext> {
  const db = prisma as any;

  const byHeaderSlug = request.headers.get('x-tenant-slug')?.trim().toLowerCase();
  if (byHeaderSlug) {
    const tenant = await ensureTenantBySlug(byHeaderSlug);
    return {
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
      tenantName: tenant.name,
      source: 'header',
    };
  }

  const bySubdomainSlug = extractTenantSlugFromHost(request.headers.get('host'));
  if (bySubdomainSlug) {
    const tenant = await ensureTenantBySlug(bySubdomainSlug);
    return {
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
      tenantName: tenant.name,
      source: 'subdomain',
    };
  }

  if (options.userId) {
    const user = await db.user.findUnique({
      where: { id: options.userId },
      select: {
        tenantId: true,
        tenant: { select: { id: true, slug: true, name: true } },
      },
    });

    if (user?.tenantId && user?.tenant) {
      return {
        tenantId: user.tenant.id,
        tenantSlug: user.tenant.slug,
        tenantName: user.tenant.name,
        source: 'user',
      };
    }
  }

  if (options.fallbackToDefault !== false) {
    const tenant = await ensureTenantBySlug(DEFAULT_TENANT_SLUG);
    return {
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
      tenantName: tenant.name,
      source: 'default',
    };
  }

  throw new Error('Não foi possível resolver o tenant da requisição');
}
