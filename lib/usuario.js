import { cookies } from 'next/headers';
import { COOKIE, usuarioDeToken } from './sesion';

// Para páginas y layouts del servidor
export const usuarioActual = async () => usuarioDeToken((await cookies()).get(COOKIE)?.value);
