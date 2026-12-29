import { redirect } from 'next/navigation';
import Sesion from '@/app/components/Sesion';
import { usuarioActual } from '@/lib/usuario';

export default async function PrivadaLayout({ children }) {
  const usuario = await usuarioActual();
  if (!usuario) redirect('/login');

  return <Sesion nombre={usuario.name} esDemo={usuario.isDemo}>{children}</Sesion>;
}
