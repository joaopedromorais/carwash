export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    const services = await prisma.service.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(services ?? []);
  } catch (error: any) {
    console.error('Services GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar servi\u00e7os' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    const body = await request.json();
    const { name, description, price, duration } = body ?? {};

    if (!name || price == null || !duration) {
      return NextResponse.json({ error: 'Campos obrigat\u00f3rios faltando' }, { status: 400 });
    }

    const service = await prisma.service.create({
      data: { name, description: description || null, price: parseFloat(price), duration: parseInt(duration) },
    });

    return NextResponse.json(service);
  } catch (error: any) {
    console.error('Services POST error:', error);
    return NextResponse.json({ error: 'Erro ao criar servi\u00e7o' }, { status: 500 });
  }
}
