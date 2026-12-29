import { exigir, ruta } from '@/lib/api';
import { prisma } from '@/lib/db';

export const DELETE = ruta({}, async ({ usuario, params }) => {
  exigir(await prisma.workoutRoutine.deleteMany({ where: { id: params.id, userId: usuario.id } }), 'Rutina no encontrada');
  return { message: 'Rutina eliminada' };
});
