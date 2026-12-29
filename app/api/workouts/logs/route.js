import { ErrorApi, ruta } from '@/lib/api';
import { prisma } from '@/lib/db';
import { porEjercicio, registroEjercicio } from '@/lib/validacion';

// GET - Obtener los últimos 30 registros de un ejercicio
export const GET = ruta({ consulta: porEjercicio }, ({ usuario, filtros }) =>
  prisma.exerciseLog.findMany({
    where: { exerciseId: filtros.exerciseId, exercise: { routine: { userId: usuario.id } } },
    orderBy: { date: 'desc' },
    take: 30,
  })
);

// POST - Registrar el progreso de un ejercicio
export const POST = ruta({ cuerpo: registroEjercicio }, async ({ usuario, datos }) => {
  const propio = await prisma.exercise.count({ where: { id: datos.exerciseId, routine: { userId: usuario.id } } });
  if (!propio) throw new ErrorApi(404, 'Ejercicio no encontrado');
  return prisma.exerciseLog.create({ data: datos });
});
