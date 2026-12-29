import { exigir, ruta } from '@/lib/api';
import { prisma } from '@/lib/db';

export const DELETE = ruta({}, async ({ usuario, params }) => {
  exigir(await prisma.task.deleteMany({ where: { id: params.id, userId: usuario.id } }), 'Tarea no encontrada');
  return { message: 'Tarea eliminada' };
});
