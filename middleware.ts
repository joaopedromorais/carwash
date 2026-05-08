import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

function extractTenantFromHost(host?: string | null) {
  if (!host) return null;

  const normalized = host.toLowerCase().split(':')[0];
  if (normalized === 'localhost' || normalized === '127.0.0.1') return null;

  const parts = normalized.split('.').filter(Boolean);
  if (parts.length < 3) return null;

  const subdomain = parts[0];
  if (!subdomain || subdomain === 'www') return null;

  return subdomain;
}

export default withAuth(
  function middleware(req) {
    const tenantFromHeader = req.headers.get('x-tenant-slug')?.trim().toLowerCase();
    const tenantFromSubdomain = extractTenantFromHost(req.headers.get('host'));
    const tenantSlug =
      tenantFromHeader ||
      tenantFromSubdomain ||
      process.env.DEFAULT_TENANT_SLUG ||
      'default';

    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-tenant-slug', tenantSlug);

    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });

    response.headers.set('x-tenant-slug', tenantSlug);
    return response;
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req?.nextUrl ?? {};
        if (
          pathname === '/login' ||
          pathname === '/api/signup' ||
          pathname?.startsWith('/api/auth')
        ) {
          return true;
        }
        return !!token;
      },
    },
  },
);

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/clients/:path*',
    '/services/:path*',
    '/bookings/:path*',
    '/settings/:path*',
    '/api/bookings/:path*',
    '/api/whatsapp/:path*',
  ],
};
