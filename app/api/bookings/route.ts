export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { resolveTenantContext } from '@/lib/tenant';
import { getTenantPrisma } from '@/lib/prisma-tenant';
import { sendWhatsAppMessage } from '@/lib/whatsapp';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const tenant = await resolveTenantContext(request, {
      userId: (session.user as any)?.id,
      fallbackToDefault: true,
    });

    const tenantDb = getTenantPrisma(tenant.tenantId);

    const searchParams = request?.nextUrl?.searchParams;
    const status = searchParams?.get?.('status') ?? '';
    const dateStr = searchParams?.get?.('date') ?? '';

    const where: any = {};
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (dateStr) {
      const date = new Date(dateStr);
      date.setHours(0, 0, 0, 0);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      where.date = { gte: date, lt: nextDay };
    }

    const bookings = await tenantDb.booking.findMany({
      where,
      include: { client: true, service: true },
      orderBy: [{ date: 'desc' }, { time: 'desc' }],
    });

    const result =
      bookings?.map?.((b: any) => ({
        id: b?.id,
        date: b?.date,
        time: b?.time ?? '',
        status: b?.status ?? '',
        paymentStatus: b?.paymentStatus ?? '',
        notes: b?.notes ?? null,
        clientId: b?.clientId ?? '',
        serviceId: b?.serviceId ?? '',
        clientName: b?.client?.name ?? '',
        clientPhone: b?.client?.phone ?? '',
        clientVehicle: b?.client?.vehicle ?? '',
        clientPlate: b?.client?.plate ?? '',
        serviceName: b?.service?.name ?? '',
        servicePrice: b?.service?.price ?? 0,
        serviceDuration: b?.service?.duration ?? 0,
        createdAt: b?.createdAt,
      })) ?? [];

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Bookings GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar agendamentos' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

    const body = await request.json();
    const { clientId, serviceId, date, time, notes, sendWhatsAppNotification } = body ?? {};

    if (!clientId || !serviceId || !date || !time) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 });
    }

    const tenant = await resolveTenantContext(request, {
      userId: (session.user as any)?.id,
      fallbackToDefault: true,
    });

    const tenantDb = getTenantPrisma(tenant.tenantId);

    const [client, service] = await Promise.all([
      tenantDb.client.findFirst({ where: { id: clientId } }),
      tenantDb.service.findFirst({ where: { id: serviceId } }),
    ]);

    if (!client) {
      return NextResponse.json({ error: 'Cliente não encontrado para este tenant' }, { status: 404 });
    }

    if (!service) {
      return NextResponse.json({ error: 'Serviço não encontrado para este tenant' }, { status: 404 });
    }

    const booking = await tenantDb.booking.create({
      data: {
        clientId,
        serviceId,
        date: new Date(date),
        time,
        notes: notes || null,
        status: 'SCHEDULED',
        paymentStatus: 'PENDING',
      },
      include: { client: true, service: true },
    });

    if (sendWhatsAppNotification && client?.phone) {
      const dateLabel = new Date(date).toLocaleDateString('pt-BR');
      const message = `Olá ${client.name}, seu agendamento na ${tenant.tenantName} foi confirmado para ${dateLabel} às ${time}. Serviço: ${service.name}.`;

      await sendWhatsAppMessage({
        tenantId: tenant.tenantId,
        to: client.phone,
        message,
      });
    }

    return NextResponse.json(booking);
  } catch (error: any) {
    console.error('Bookings POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar agendamento' }, { status: 500 });
  }
}
