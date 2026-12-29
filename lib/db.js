import { PrismaClient } from '@prisma/client';

// Una sola conexión compartida, también cuando Next recarga en desarrollo
export const prisma = globalThis.prismaSyncro ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalThis.prismaSyncro = prisma;
