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
    const search = searchParams?.get?.('search') ?? '';

    const where: any = { active: true };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' as const } },
        { phone: { contains: search } },
      ];
    }

    const clients = await prisma.client.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(clients ?? []);
  } catch (error: any) {
    console.error('Clients GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar clientes' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    const body = await request.json();
    const { name, phone, email, vehicle, plate } = body ?? {};

    if (!name || !phone || !vehicle || !plate) {
      return NextResponse.json({ error: 'Campos obrigat\u00f3rios faltando' }, { status: 400 });
    }

    const client = await prisma.client.create({
      data: { name, phone, email: email || null, vehicle, plate },
    });

    return NextResponse.json(client);
  } catch (error: any) {
    console.error('Clients POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar cliente' }, { status: 500 });
  }
}
