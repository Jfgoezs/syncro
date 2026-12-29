import { prisma } from './db';
import { ErrorApi } from './api';

export const ipDe = (request) =>
  request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';

// Cuenta intentos en la base porque en Vercel cada instancia tiene su propia memoria.
// La suma ocurre en una sola sentencia para que dos solicitudes a la vez no se salten el límite.
export async function limitar(clave, maximo, minutos) {
  const [{ count }] = await prisma.$queryRaw`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${clave}, 1, (now() AT TIME ZONE 'UTC') + ${minutos}::int * interval '1 minute')
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= (now() AT TIME ZONE 'UTC') THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= (now() AT TIME ZONE 'UTC') THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  if (count > maximo) throw new ErrorApi(429, 'Demasiados intentos. Espera unos minutos.');
}
