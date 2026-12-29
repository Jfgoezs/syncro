import { NextResponse } from 'next/server';
import { ErrorApi, ruta } from '@/lib/api';
import { verificarClave } from '@/lib/clave';
import { prisma } from '@/lib/db';
import { ipDe, limitar } from '@/lib/limite';
import { abrirSesion } from '@/lib/sesion';
import { ingreso } from '@/lib/validacion';

export const POST = ruta({ publica: true, cuerpo: ingreso }, async ({ request, datos }) => {
  await limitar(`ingreso-ip:${ipDe(request)}`, 30, 15);
  await limitar(`ingreso:${ipDe(request)}:${datos.email}`, 5, 15);
  const usuario = await prisma.user.findUnique({ where: { email: datos.email } });
  if (!(await verificarClave(datos.password, usuario?.passwordHash))) {
    throw new ErrorApi(401, 'Correo o contraseña incorrectos');
  }
  return abrirSesion(NextResponse.json({ name: usuario.name }), usuario);
});
