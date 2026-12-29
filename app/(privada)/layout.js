import { redirect } from 'next/navigation';
import BarraSesion from '@/app/components/BarraSesion';
import { usuarioActual } from '@/lib/usuario';

export default async function PrivadaLayout({ children }) {
  const usuario = await usuarioActual();
  if (!usuario) redirect('/login');

  return (
    <>
      <BarraSesion nombre={usuario.name} esDemo={usuario.isDemo} />
      {children}
    </>
  );
}
