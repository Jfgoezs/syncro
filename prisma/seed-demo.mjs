import { PrismaClient } from '@prisma/client';
import { restaurarDemo } from '../lib/demo.mjs';

const prisma = new PrismaClient();

try {
  console.log('Demo restaurada:', await restaurarDemo(prisma));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
