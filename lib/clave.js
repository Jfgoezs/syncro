import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derivar = promisify(scrypt);
const LARGO = 64;

export async function cifrarClave(clave) {
  const sal = randomBytes(16);
  const hash = await derivar(clave, sal, LARGO);
  return `${sal.toString('hex')}:${hash.toString('hex')}`;
}

// Sin hash guardado también deriva una clave: la respuesta tarda lo mismo
// y no revela si el correo existe.
export async function verificarClave(clave, guardada) {
  const [sal, hash] = (guardada ?? `${'0'.repeat(32)}:${'0'.repeat(LARGO * 2)}`).split(':');
  const calculado = await derivar(clave, Buffer.from(sal, 'hex'), LARGO);
  return timingSafeEqual(calculado, Buffer.from(hash, 'hex')) && Boolean(guardada);
}
