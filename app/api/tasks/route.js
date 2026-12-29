import { ruta } from '@/lib/api';
import { prisma } from '@/lib/db';
import { tarea } from '@/lib/validacion';

// GET - Obtener las tareas activas
export const GET = ruta({}, ({ usuario }) =>
  prisma.task.findMany({ where: { userId: usuario.id, isActive: true }, orderBy: { createdAt: 'asc' } })
);

// POST - Crear tarea
export const POST = ruta({ cuerpo: tarea }, ({ usuario, datos }) =>
  prisma.task.create({ data: { ...datos, userId: usuario.id } })
);
