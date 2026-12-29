import { ruta } from '@/lib/api';
import { prisma } from '@/lib/db';
import { porMes } from '@/lib/validacion';

// GET - Tareas completadas por día del mes. Las fechas se guardan a medianoche UTC.
export const GET = ruta({ consulta: porMes }, async ({ usuario, filtros: { year, month } }) => {
  const dias = await prisma.dailyTask.groupBy({
    by: ['date'],
    where: {
      date: { gte: new Date(Date.UTC(year, month - 1, 1)), lt: new Date(Date.UTC(year, month, 1)) },
      completed: true,
      task: { userId: usuario.id },
    },
    _count: { id: true },
  });
  return Object.fromEntries(dias.map((dia) => [dia.date.getUTCDate(), dia._count.id]));
});
