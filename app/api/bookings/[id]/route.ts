export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    const body = await request.json();
    const { clientId, serviceId, date, time, status, paymentStatus, notes } = body ?? {};

    const data: any = {};
    if (clientId) data.clientId = clientId;
    if (serviceId) data.serviceId = serviceId;
    if (date) data.date = new Date(date);
    if (time) data.time = time;
    if (status) data.status = status;
    if (paymentStatus) data.paymentStatus = paymentStatus;
    if (notes !== undefined) data.notes = notes || null;

    const booking = await prisma.booking.update({
      where: { id: params?.id ?? '' },
      data,
      include: { client: true, service: true },
    });

    return NextResponse.json(booking);
  } catch (error: any) {
    console.error('Booking PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar agendamento' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    await prisma.booking.update({
      where: { id: params?.id ?? '' },
      data: { status: 'CANCELLED' },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Booking DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao cancelar agendamento' }, { status: 500 });
  }
}
