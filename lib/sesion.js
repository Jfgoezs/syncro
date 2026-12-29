import { createHash, randomBytes } from 'node:crypto';
import { prisma } from './db';

export const COOKIE = 'syncro_sesion';
export const HORAS_DEMO = 24;
const HORAS_CUENTA = 24 * 30;

const huella = (token) => createHash('sha256').update(token).digest('hex');

const opciones = (expires) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  expires,
});

export async function abrirSesion(response, usuario) {
  const token = randomBytes(32).toString('base64url');
  const horas = usuario.isDemo ? HORAS_DEMO : HORAS_CUENTA;
  const expiresAt = new Date(Date.now() + horas * 60 * 60 * 1000);
  await prisma.session.create({ data: { id: huella(token), userId: usuario.id, expiresAt } });
  response.cookies.set(COOKIE, token, opciones(expiresAt));
  return response;
}

export async function cerrarSesion(response, token) {
  if (token) await prisma.session.deleteMany({ where: { id: huella(token) } });
  response.cookies.set(COOKIE, '', opciones(new Date(0)));
  return response;
}

export async function usuarioDeToken(token) {
  if (!token) return null;
  const sesion = await prisma.session.findUnique({
    where: { id: huella(token) },
    select: { expiresAt: true, user: { select: { id: true, name: true, email: true, isDemo: true } } },
  });
  return sesion && sesion.expiresAt > new Date() ? sesion.user : null;
}
