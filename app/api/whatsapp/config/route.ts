export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { resolveTenantContext } from '@/lib/tenant';
import type { WhatsAppConfigInput } from '@/types/whatsapp';
import { prisma } from '@/lib/prisma';

function maskToken(token?: string | null) {
  if (!token) return null;
  if (token.length <= 8) return '********';
  return `${token.slice(0, 4)}...${token.slice(-4)}`;
}

function sanitizeConfig(config: any) {
  return {
    id: config.id,
    tenantId: config.tenantId,
    phoneNumberId: config.phoneNumberId,
    businessAccountId: config.businessAccountId,
    verifyToken: config.verifyToken,
    appSecret: config.appSecret,
    apiVersion: config.apiVersion,
    webhookUrl: config.webhookUrl,
    defaultCountryCode: config.defaultCountryCode,
    enabled: config.enabled,
    createdAt: config.createdAt,
    updatedAt: config.updatedAt,
    accessTokenMasked: maskToken(config.accessToken),
  };
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const tenant = await resolveTenantContext(request, {
      userId: (session.user as any)?.id,
      fallbackToDefault: true,
    });

    const db = prisma as any;
    const config = await db.tenantWhatsAppConfig.findUnique({
      where: { tenantId: tenant.tenantId },
    });

    if (!config) {
      return NextResponse.json({
        tenantId: tenant.tenantId,
        tenantSlug: tenant.tenantSlug,
        configured: false,
      });
    }

    return NextResponse.json({
      ...sanitizeConfig(config),
      configured: true,
    });
  } catch (error: any) {
    console.error('WhatsApp config GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar configuração de WhatsApp' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const body = (await request.json()) as Partial<WhatsAppConfigInput>;

    if (!body?.phoneNumberId) {
      return NextResponse.json({ error: 'phoneNumberId é obrigatório' }, { status: 400 });
    }

    const tenant = await resolveTenantContext(request, {
      userId: (session.user as any)?.id,
      fallbackToDefault: true,
    });

    const db = prisma as any;
    const previous = await db.tenantWhatsAppConfig.findUnique({
      where: { tenantId: tenant.tenantId },
    });

    if (!previous && !body.accessToken) {
      return NextResponse.json(
        { error: 'accessToken é obrigatório na primeira configuração' },
        { status: 400 },
      );
    }

    const config = await db.tenantWhatsAppConfig.upsert({
      where: { tenantId: tenant.tenantId },
      create: {
        tenantId: tenant.tenantId,
        phoneNumberId: body.phoneNumberId,
        businessAccountId: body.businessAccountId ?? null,
        accessToken: body.accessToken ?? '',
        verifyToken: body.verifyToken ?? null,
        appSecret: body.appSecret ?? null,
        apiVersion: body.apiVersion ?? 'v20.0',
        webhookUrl: body.webhookUrl ?? null,
        defaultCountryCode: body.defaultCountryCode ?? '55',
        enabled: body.enabled ?? true,
      },
      update: {
        phoneNumberId: body.phoneNumberId,
        businessAccountId: body.businessAccountId ?? null,
        accessToken: body.accessToken ?? previous?.accessToken ?? '',
        verifyToken: body.verifyToken ?? null,
        appSecret: body.appSecret ?? null,
        apiVersion: body.apiVersion ?? 'v20.0',
        webhookUrl: body.webhookUrl ?? null,
        defaultCountryCode: body.defaultCountryCode ?? '55',
        enabled: body.enabled ?? true,
      },
    });

    return NextResponse.json(sanitizeConfig(config));
  } catch (error: any) {
    console.error('WhatsApp config PUT error:', error);
    return NextResponse.json({ error: 'Erro ao salvar configuração de WhatsApp' }, { status: 500 });
  }
}
