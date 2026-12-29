import { NextResponse } from 'next/server';
import { ErrorApi, ruta } from '@/lib/api';
import { prisma } from '@/lib/db';
import { borrarDemosVencidas, crearUsuarioDemo } from '@/lib/demo.mjs';
import { ipDe, limitar } from '@/lib/limite';
import { abrirSesion, HORAS_DEMO } from '@/lib/sesion';

const MAXIMO_DEMOS = 200;

export const maxDuration = 30;

// POST - Entrar a una copia propia de la demo, sin registrarse
export const POST = ruta({ publica: true }, async ({ request }) => {
  await limitar(`demo:${ipDe(request)}`, 10, 60);
  await borrarDemosVencidas(prisma, HORAS_DEMO);
  if ((await prisma.user.count({ where: { isDemo: true } })) >= MAXIMO_DEMOS) {
    throw new ErrorApi(503, 'La demo tiene muchas visitas en este momento. Intenta más tarde.');
  }
  const usuario = await crearUsuarioDemo(prisma);
  return abrirSesion(NextResponse.json({ name: usuario.name }, { status: 201 }), usuario);
});
