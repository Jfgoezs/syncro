// Pasa los datos creados antes de que existieran las cuentas a un usuario ya registrado.
// Uso: npm run db:reclamar -- correo@ejemplo.com
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const ANTERIOR = 'datos-anteriores';

try {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error('Indica el correo de la cuenta que recibirá los datos');
  const cuenta = await prisma.user.findUnique({ where: { email } });
  if (!cuenta || cuenta.isDemo) throw new Error(`No hay una cuenta registrada con ${email}`);

  const mover = { where: { userId: ANTERIOR }, data: { userId: cuenta.id } };
  const [tareas, eventos, rutinas] = await prisma.$transaction([
    prisma.task.updateMany(mover),
    prisma.event.updateMany(mover),
    prisma.workoutRoutine.updateMany(mover),
    prisma.user.deleteMany({ where: { id: ANTERIOR } }),
  ]);
  console.log(`Listo: ${tareas.count} tareas, ${eventos.count} eventos y ${rutinas.count} rutinas`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
