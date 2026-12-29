import { Big_Shoulders, Hanken_Grotesk } from 'next/font/google';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import Tema from './Tema';
import './globals.css';

const titulos = Big_Shoulders({ subsets: ['latin'], axes: ['opsz'], variable: '--fuente-titulos', adjustFontFallback: false });
const texto = Hanken_Grotesk({ subsets: ['latin'], variable: '--fuente-texto' });

export const metadata = {
  title: 'Syncro',
  description: 'Tareas, agenda y rutinas de ejercicio en un solo lugar',
};
export const viewport = { themeColor: '#ebece6' };

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${titulos.variable} ${texto.variable}`}>
      <body>
        <AntdRegistry>
          <Tema>{children}</Tema>
        </AntdRegistry>
      </body>
    </html>
  );
}
