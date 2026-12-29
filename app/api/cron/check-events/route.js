import { ErrorApi, esCron, ruta } from '@/lib/api';
import { prisma } from '@/lib/db';
import { sendEventReminder } from '@/lib/email';

const DIA_MS = 24 * 60 * 60 * 1000;

// GET - Enviar recordatorios de los eventos de las próximas 24 horas
export const GET = ruta({ publica: true }, async ({ request }) => {
  if (!esCron(request)) throw new ErrorApi(401, 'No autorizado');
  // El sitio público no verifica los correos registrados: no envía mensajes
  if (process.env.DEMO_MODE === 'true') return { enviados: 0, desactivado: true };

  const ahora = new Date();
  const eventos = await prisma.event.findMany({
    where: {
      date: { gte: ahora, lte: new Date(ahora.getTime() + DIA_MS) },
      emailSent: false,
      user: { isDemo: false, passwordHash: { not: null } },
    },
    include: { user: { select: { email: true } } },
  });

  let enviados = 0;
  for (const evento of eventos) {
    if (!(await sendEventReminder(evento, evento.user.email))) continue;
    await prisma.event.update({ where: { id: evento.id }, data: { emailSent: true } });
    enviados++;
  }
  return { enviados };
});
