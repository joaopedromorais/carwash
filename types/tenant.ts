export type TenantResolutionSource =
  | 'subdomain'
  | 'header'
  | 'user'
  | 'default'
  | 'unknown';

export interface TenantContext {
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
  source: TenantResolutionSource;
}

export interface TenantResolverOptions {
  fallbackToDefault?: boolean;
  userId?: string | null;
}

export interface TenantUpsertInput {
  slug: string;
  name: string;
  domain?: string | null;
  isActive?: boolean;
}
