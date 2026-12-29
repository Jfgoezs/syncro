'use client';

import { useState, useSyncExternalStore } from 'react';
import { App, Button, Drawer, Spin, Tooltip } from 'antd';
import { CalendarOutlined, CheckSquareOutlined, HomeOutlined, LogoutOutlined, MenuUnfoldOutlined, ThunderboltOutlined } from '@ant-design/icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { enviar } from '@/lib/pedir';
import { useSesion } from './Sesion';
import './marco.css';

const SECCIONES = [
  ['/', 'Inicio', HomeOutlined],
  ['/calendar', 'Agenda', CalendarOutlined],
  ['/tasks', 'Tareas', CheckSquareOutlined],
  ['/workouts', 'Rutinas', ThunderboltOutlined],
];

const sinCambios = () => () => {};

const Navegacion = ({ className }) => {
  const actual = usePathname();
  return (
    <nav className={className} aria-label="Principal">
      {SECCIONES.map(([ruta, nombre, Icono]) => (
        <Link key={ruta} href={ruta} aria-current={actual === ruta ? 'page' : undefined}><Icono /> {nombre}</Link>
      ))}
    </nav>
  );
};

/** Estructura de las pantallas privadas: una agenda con separadores arriba y, a la derecha, su columna de consulta. */
export default function Marco({ lateral, cargando, fijo, children }) {
  const { message } = App.useApp();
  const { nombre, esDemo } = useSesion();
  const [saliendo, setSaliendo] = useState(false);
  const [abierto, setAbierto] = useState(false);
  // Las fechas dependen de la zona horaria de la persona: se dibujan solo en el navegador
  const enNavegador = useSyncExternalStore(sinCambios, () => true, () => false);

  const salir = async () => {
    setSaliendo(true);
    try {
      await enviar('/api/auth/salida');
      window.location.assign('/login');
    } catch (error) {
      message.error(error.message);
      setSaliendo(false);
    }
  };

  const botonSalir = (
    <Tooltip title="Cerrar sesión">
      <Button type="text" icon={<LogoutOutlined />} aria-label="Cerrar sesión" loading={saliendo} onClick={salir} />
    </Tooltip>
  );
  const listo = enNavegador && !cargando;

  return (
    <div className={fijo ? 'marco marco-fijo' : 'marco'}>
      <header className="marco-movil">
        <Link href="/" className="titular marca">Syncro</Link>
        {esDemo && <span className="nota">Demo de 24 horas</span>}
        {lateral && <Button type="text" icon={<MenuUnfoldOutlined />} aria-label="Abrir panel lateral" onClick={() => setAbierto(true)} />}
        {botonSalir}
      </header>

      <header className="tapa">
        <Link href="/" className="titular marca">Syncro</Link>
        <Navegacion className="separadores" />
        <p className="cuenta"><strong>{nombre}</strong>{esDemo && <span className="nota">Demo de 24 horas</span>}</p>
        {botonSalir}
      </header>
      <Drawer open={abierto} onClose={() => setAbierto(false)} placement="right" size={300} title={nombre}>
        <div className="lateral-movil">{listo && lateral}</div>
      </Drawer>

      <div className="hoja">
        <main className="panel">{listo ? children : <Spin size="large" className="cargando" />}</main>
        {listo && lateral && <aside className="lateral">{lateral}</aside>}
      </div>
      <Navegacion className="menu-movil" />
    </div>
  );
}
