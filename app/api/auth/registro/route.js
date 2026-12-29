import { NextResponse } from 'next/server';
import { ErrorApi, ruta } from '@/lib/api';
import { cifrarClave } from '@/lib/clave';
import { prisma } from '@/lib/db';
import { ipDe, limitar } from '@/lib/limite';
import { abrirSesion } from '@/lib/sesion';
import { registro } from '@/lib/validacion';

export const POST = ruta({ publica: true, cuerpo: registro }, async ({ request, datos }) => {
  await limitar(`registro:${ipDe(request)}`, 5, 60);
  if (await prisma.user.findUnique({ where: { email: datos.email } })) {
    throw new ErrorApi(409, 'Ya hay una cuenta con ese correo');
  }
  const usuario = await prisma.user.create({
    data: { name: datos.name, email: datos.email, passwordHash: await cifrarClave(datos.password) },
  });
  return abrirSesion(NextResponse.json({ name: usuario.name }, { status: 201 }), usuario);
});
