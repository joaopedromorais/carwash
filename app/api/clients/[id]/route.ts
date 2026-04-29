export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    const client = await prisma.client.findUnique({ where: { id: params?.id ?? '' } });
    if (!client) return NextResponse.json({ error: 'Cliente n\u00e3o encontrado' }, { status: 404 });

    return NextResponse.json(client);
  } catch (error: any) {
    console.error('Client GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar cliente' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    const body = await request.json();
    const { name, phone, email, vehicle, plate } = body ?? {};

    const client = await prisma.client.update({
      where: { id: params?.id ?? '' },
      data: { name, phone, email: email || null, vehicle, plate },
    });

    return NextResponse.json(client);
  } catch (error: any) {
    console.error('Client PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar cliente' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    await prisma.client.update({
      where: { id: params?.id ?? '' },
      data: { active: false },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Client DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao remover cliente' }, { status: 500 });
  }
}
