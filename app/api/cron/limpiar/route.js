import { NextResponse } from 'next/server';
import { ErrorApi, esCron, ruta } from '@/lib/api';
import { prisma } from '@/lib/db';
import { borrarDemosVencidas } from '@/lib/demo.mjs';
import { HORAS_DEMO } from '@/lib/sesion';

// GET - Borrar demos, sesiones y límites vencidos (cron diario de Vercel)
export const GET = ruta({ publica: true }, async ({ request }) => {
  if (!esCron(request)) throw new ErrorApi(401, 'No autorizado');
  const ahora = new Date();
  const demos = await borrarDemosVencidas(prisma, HORAS_DEMO);
  const sesiones = await prisma.session.deleteMany({ where: { expiresAt: { lte: ahora } } });
  const limites = await prisma.rateLimit.deleteMany({ where: { resetAt: { lte: ahora } } });
  return NextResponse.json({ demos: demos.count, sesiones: sesiones.count, limites: limites.count });
});
