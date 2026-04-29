export const dynamic = "force-dynamic";

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalClients, todayBookings, pendingBookings, upcomingBookings] = await Promise.all([
      prisma.client.count({ where: { active: true } }),
      prisma.booking.count({
        where: { date: { gte: today, lt: tomorrow }, status: { not: 'CANCELLED' } },
      }),
      prisma.booking.count({ where: { status: 'SCHEDULED' } }),
      prisma.booking.findMany({
        where: { status: 'SCHEDULED', date: { gte: today } },
        include: { client: true, service: true },
        orderBy: [{ date: 'asc' }, { time: 'asc' }],
        take: 5,
      }),
    ]);

    return NextResponse.json({
      totalClients,
      todayBookings,
      pendingBookings,
      upcomingBookings: upcomingBookings?.map?.((b: any) => ({
        id: b?.id,
        date: b?.date,
        time: b?.time ?? '',
        status: b?.status ?? '',
        paymentStatus: b?.paymentStatus ?? '',
        clientName: b?.client?.name ?? '',
        clientVehicle: b?.client?.vehicle ?? '',
        serviceName: b?.service?.name ?? '',
        servicePrice: b?.service?.price ?? 0,
      })) ?? [],
    });
  } catch (error: any) {
    console.error('Dashboard error:', error);
    return NextResponse.json({ error: 'Erro ao carregar dashboard' }, { status: 500 });
  }
}
