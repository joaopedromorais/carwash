export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getFileUrl } from '@/lib/s3';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    let settings = await prisma.settings.findUnique({ where: { id: 'main' } });
    if (!settings) {
      settings = await prisma.settings.create({
        data: { id: 'main', companyName: 'AutoWash Pro', primaryColor: '#0EA5E9' },
      });
    }

    let logoUrl = null;
    if (settings?.logoPath) {
      // If logoPath starts with / it's a local path, use directly
      if (settings.logoPath.startsWith('/')) {
        logoUrl = settings.logoPath;
      } else {
        try {
          logoUrl = await getFileUrl(settings.logoPath, settings?.logoIsPublic ?? true);
        } catch (e: any) {
          console.error('Error getting logo URL:', e);
        }
      }
    }

    return NextResponse.json({ ...(settings ?? {}), logoUrl });
  } catch (error: any) {
    console.error('Settings GET error:', error);
    return NextResponse.json({ error: 'Erro ao buscar configurações' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'N\u00e3o autorizado' }, { status: 401 });

    const body = await request.json();
    const { companyName, primaryColor, logoPath, logoIsPublic } = body ?? {};

    const data: any = {};
    if (companyName !== undefined) data.companyName = companyName;
    if (primaryColor !== undefined) data.primaryColor = primaryColor;
    if (logoPath !== undefined) data.logoPath = logoPath;
    if (logoIsPublic !== undefined) data.logoIsPublic = logoIsPublic;
    // Support direct logoUrl for local uploads
    if (body?.logoUrl !== undefined) data.logoPath = body.logoUrl;

    const settings = await prisma.settings.update({
      where: { id: 'main' },
      data,
    });

    let logoUrl = null;
    if (settings?.logoPath) {
      if (settings.logoPath.startsWith('/')) {
        logoUrl = settings.logoPath;
      } else {
        try {
          logoUrl = await getFileUrl(settings.logoPath, settings?.logoIsPublic ?? true);
        } catch (e: any) {
          console.error('Error getting logo URL:', e);
        }
      }
    }

    return NextResponse.json({ ...(settings ?? {}), logoUrl });
  } catch (error: any) {
    console.error('Settings PUT error:', error);
    return NextResponse.json({ error: 'Erro ao atualizar configurações' }, { status: 500 });
  }
}
