import { exigir, ruta } from '@/lib/api';
import { prisma } from '@/lib/db';
import { evento, eventoEditado } from '@/lib/validacion';

// GET - Obtener los eventos
export const GET = ruta({}, ({ usuario }) =>
  prisma.event.findMany({ where: { userId: usuario.id }, orderBy: { date: 'asc' } })
);

// POST - Crear evento
export const POST = ruta({ cuerpo: evento }, ({ usuario, datos }) =>
  prisma.event.create({ data: { ...datos, userId: usuario.id } })
);

// PUT - Actualizar evento
export const PUT = ruta({ cuerpo: eventoEditado }, async ({ usuario, datos: { id, ...data } }) => {
  exigir(await prisma.event.updateMany({ where: { id, userId: usuario.id }, data }), 'Evento no encontrado');
  return { id, ...data };
});
