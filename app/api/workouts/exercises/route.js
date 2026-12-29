import { ErrorApi, ruta } from '@/lib/api';
import { prisma } from '@/lib/db';
import { ejercicio } from '@/lib/validacion';

// POST - Agregar un ejercicio a una rutina propia
export const POST = ruta({ cuerpo: ejercicio }, async ({ usuario, datos }) => {
  const propia = await prisma.workoutRoutine.count({ where: { id: datos.routineId, userId: usuario.id } });
  if (!propia) throw new ErrorApi(404, 'Rutina no encontrada');
  return prisma.exercise.create({ data: datos });
});
