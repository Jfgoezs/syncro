import { ErrorApi, ruta } from '@/lib/api';
import { prisma } from '@/lib/db';
import { porDia, tareaDiaria } from '@/lib/validacion';

// GET - Obtener las tareas de un día
export const GET = ruta({ consulta: porDia }, ({ usuario, filtros }) =>
  prisma.dailyTask.findMany({ where: { date: filtros.date, task: { userId: usuario.id } }, include: { task: true } })
);

// POST - Marcar o desmarcar una tarea en un día
export const POST = ruta({ cuerpo: tareaDiaria }, async ({ usuario, datos }) => {
  const { date, taskId, completed } = datos;
  const propia = await prisma.task.count({ where: { id: taskId, userId: usuario.id } });
  if (!propia) throw new ErrorApi(404, 'Tarea no encontrada');
  return prisma.dailyTask.upsert({
    where: { date_taskId: { date, taskId } },
    update: { completed },
    create: { date, taskId, completed },
  });
});
