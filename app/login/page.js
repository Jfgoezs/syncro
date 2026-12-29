import { redirect } from 'next/navigation';
import { usuarioActual } from '@/lib/usuario';
import Ingreso from './Ingreso';

export const metadata = { title: 'Ingresar | Syncro' };

export default async function LoginPage() {
  if (await usuarioActual()) redirect('/');
  return <Ingreso />;
}
