import { execSync } from 'node:child_process';

// Las pruebas vacían la base, por eso exigen una propia cuyo nombre termine en _test.
export default function preparar() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('Define TEST_DATABASE_URL con una base vacía cuyo nombre termine en _test');
  if (!new URL(url).pathname.endsWith('_test')) throw new Error('El nombre de la base de TEST_DATABASE_URL debe terminar en _test');
  process.env.DATABASE_URL = url;
  execSync('npx prisma migrate deploy', { env: { ...process.env, DATABASE_URL: url }, stdio: 'pipe' });
}
