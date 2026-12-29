import { ruta } from '@/lib/api';
import { prisma } from '@/lib/db';
import { rutina } from '@/lib/validacion';

// GET - Obtener las rutinas con los últimos registros de cada ejercicio
export const GET = ruta({}, ({ usuario }) =>
  prisma.workoutRoutine.findMany({
    where: { userId: usuario.id, isActive: true },
    include: {
      exercises: {
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        include: {
          logs: { orderBy: { date: 'desc' }, take: 12 },
          _count: { select: { logs: true } },
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  })
);

// POST - Crear rutina
export const POST = ruta({ cuerpo: rutina }, ({ usuario, datos }) =>
  prisma.workoutRoutine.create({ data: { ...datos, userId: usuario.id } })
);
