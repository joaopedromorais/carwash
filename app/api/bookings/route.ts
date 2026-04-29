export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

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

    const bookings = await prisma.booking.findMany({
      where,
      include: { client: true, service: true },
      orderBy: [{ date: 'desc' }, { time: 'desc' }],
    });

    const result = bookings?.map?.((b: any) => ({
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
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    const body = await request.json();
    const { clientId, serviceId, date, time, notes } = body ?? {};

    if (!clientId || !serviceId || !date || !time) {
      return NextResponse.json({ error: 'Campos obrigat\u00f3rios faltando' }, { status: 400 });
    }

    const booking = await prisma.booking.create({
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

    return NextResponse.json(booking);
  } catch (error: any) {
    console.error('Bookings POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar agendamento' }, { status: 500 });
  }
}
