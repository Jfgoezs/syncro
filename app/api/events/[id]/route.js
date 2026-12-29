import { exigir, ruta } from '@/lib/api';
import { prisma } from '@/lib/db';

export const DELETE = ruta({}, async ({ usuario, params }) => {
  exigir(await prisma.event.deleteMany({ where: { id: params.id, userId: usuario.id } }), 'Evento no encontrado');
  return { message: 'Evento eliminado' };
});
