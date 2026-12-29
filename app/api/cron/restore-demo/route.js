import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';
import { restaurarDemo } from '@/lib/demo.mjs';

const prisma = new PrismaClient();

export const maxDuration = 60;

// GET - Restaurar los datos ficticios (cron diario de Vercel)
export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    return NextResponse.json(await restaurarDemo(prisma));
  } catch (error) {
    console.error('Error al restaurar la demo:', error);
    return NextResponse.json({ error: 'No se pudo restaurar la demo' }, { status: 500 });
  }
}
