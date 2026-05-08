export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { resolveTenantContext } from '@/lib/tenant';
import { sendWhatsAppMessage } from '@/lib/whatsapp';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const body = await request.json();
    const { to, message, template } = body ?? {};

    if (!to) {
      return NextResponse.json({ error: 'Número de destino é obrigatório' }, { status: 400 });
    }

    if (!message && !template) {
      return NextResponse.json({ error: 'Informe uma mensagem ou template' }, { status: 400 });
    }

    const tenant = await resolveTenantContext(request, {
      userId: (session.user as any)?.id,
      fallbackToDefault: true,
    });

    const result = await sendWhatsAppMessage({
      tenantId: tenant.tenantId,
      to,
      message,
      template,
    });

    if (!result.success) {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('WhatsApp send error:', error);
    return NextResponse.json({ error: 'Erro ao enviar mensagem de WhatsApp' }, { status: 500 });
  }
}
