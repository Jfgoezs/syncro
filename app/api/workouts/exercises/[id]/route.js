import { exigir, ruta } from '@/lib/api';
import { prisma } from '@/lib/db';

export const DELETE = ruta({}, async ({ usuario, params }) => {
  exigir(
    await prisma.exercise.deleteMany({ where: { id: params.id, routine: { userId: usuario.id } } }),
    'Ejercicio no encontrado'
  );
  return { message: 'Ejercicio eliminado' };
});
