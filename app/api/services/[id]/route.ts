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
    const { name, description, price, duration } = body ?? {};

    const service = await prisma.service.update({
      where: { id: params?.id ?? '' },
      data: { name, description: description || null, price: parseFloat(price), duration: parseInt(duration) },
    });

    return NextResponse.json(service);
  } catch (error: any) {
    console.error('Service PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar servi\u00e7o' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    await prisma.service.update({
      where: { id: params?.id ?? '' },
      data: { active: false },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Service DELETE error:', error);
    return NextResponse.json({ error: 'Erro ao remover servi\u00e7o' }, { status: 500 });
  }
}
