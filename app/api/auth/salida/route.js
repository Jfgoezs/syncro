import { NextResponse } from 'next/server';
import { ruta } from '@/lib/api';
import { COOKIE, cerrarSesion } from '@/lib/sesion';

export const POST = ruta({ publica: true }, ({ request }) =>
  cerrarSesion(NextResponse.json({ ok: true }), request.cookies.get(COOKIE)?.value)
);
