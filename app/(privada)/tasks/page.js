'use client';

import { useCallback, useEffect, useState } from 'react';
import { App, Button, Input, Popconfirm } from 'antd';
import { CheckOutlined, DeleteOutlined, LeftOutlined, PlusOutlined, RightOutlined } from '@ant-design/icons';
import { useSearchParams } from 'next/navigation';
import Marco from '@/app/components/Marco';
import MiniMes from '@/app/components/MiniMes';
import dayjs, { clave, diaCercano, mayuscula } from '@/lib/fechas';
import { enviar, pedir } from '@/lib/pedir';
import './tareas.css';

const SEMANA = 7;
const CONSTANCIA = 30;
const leer = async (url) => (await pedir(url)).json();
const antes = (hoy, fecha) => (fecha.isAfter(hoy, 'day') ? hoy : fecha);

export default function Tareas() {
  const { message } = App.useApp();
  const pedida = useSearchParams().get('fecha');
  const [hoy] = useState(() => dayjs());
  const [fecha, setFecha] = useState(() => (dayjs(pedida ?? undefined).isValid() ? antes(dayjs(), dayjs(pedida ?? undefined)) : dayjs()));
  const [tareas, setTareas] = useState(null);
  const [hechas, setHechas] = useState(null);
  const [nueva, setNueva] = useState('');
  const [creando, setCreando] = useState(false);

  const mes = fecha.format('YYYY-MM');
  const cargarTareas = useCallback(() => leer('/api/tasks').then(setTareas).catch((e) => message.error(e.message)), [message]);
  useEffect(() => { cargarTareas(); }, [cargarTareas]);
  useEffect(() => {
    // Todo el mes a la vista y los 30 días anteriores, para calcular la constancia
    const hasta = antes(hoy, dayjs(mes).endOf('month'));
    let vigente = true;
    leer(`/api/daily-tasks?date=${clave(hasta)}&days=62`)
      .then((marcas) => vigente && setHechas(new Set(marcas.filter((m) => m.completed).map((m) => `${m.date.slice(0, 10)} ${m.taskId}`))))
      .catch((e) => message.error(e.message));
    return () => { vigente = false; };
  }, [mes, hoy, message]);

  if (!tareas || !hechas) return <Marco cargando />;

  const hecha = (dia, id) => hechas.has(`${clave(dia)} ${id}`);
  const cumplidas = (dia) => tareas.filter((t) => hecha(dia, t.id)).length;
  const ultimos = (n) => Array.from({ length: n }, (_, i) => fecha.subtract(n - 1 - i, 'day'));
  const semana = ultimos(SEMANA);
  const constancia = (id) => Math.round((ultimos(CONSTANCIA).filter((d) => hecha(d, id)).length / CONSTANCIA) * 100);
  const esHoy = fecha.isSame(hoy, 'day');
  const diasDelMes = Array.from({ length: fecha.daysInMonth() }, (_, i) => fecha.date(i + 1));

  const marcar = async (dia, id) => {
    const completed = !hecha(dia, id);
    const cambiar = (valor) => setHechas((actuales) => {
      const nuevas = new Set(actuales);
      if (valor) nuevas.add(`${clave(dia)} ${id}`); else nuevas.delete(`${clave(dia)} ${id}`);
      return nuevas;
    });
    cambiar(completed);
    try {
      await enviar('/api/daily-tasks', { date: clave(dia), taskId: id, completed });
    } catch (error) {
      cambiar(!completed);
      message.error(error.message);
    }
  };

  const crear = async () => {
    if (!nueva.trim()) return;
    setCreando(true);
    try {
      await enviar('/api/tasks', { name: nueva });
      setNueva('');
      await cargarTareas();
    } catch (error) {
      message.error(error.message);
    }
    setCreando(false);
  };

  const eliminar = async (id) => {
    try {
      await pedir(`/api/tasks/${id}`, { method: 'DELETE' });
      await cargarTareas();
    } catch (error) {
      message.error(error.message);
    }
  };

  return (
    <Marco lateral={<MiniMes key={mes} valor={fecha} onElegir={setFecha} hasta={hoy} />}>
      <header className="barra">
        <h1 className="titular">{esHoy ? 'Hoy' : mayuscula(fecha.format('dddd D'))}</h1>
        <div className="mover">
          <Button icon={<LeftOutlined />} aria-label="Día anterior" onClick={() => setFecha(fecha.subtract(1, 'day'))} />
          <Button disabled={esHoy} onClick={() => setFecha(hoy)}>Hoy</Button>
          <Button icon={<RightOutlined />} aria-label="Día siguiente" disabled={esHoy} onClick={() => setFecha(fecha.add(1, 'day'))} />
        </div>
      </header>

      <section className="tareas-mes">
        <div>
          <strong className="titular">{cumplidas(fecha)}<span> de {tareas.length}</span></strong>
          <p>tareas cumplidas {esHoy ? 'hoy' : `el ${fecha.format('D [de] MMMM')}`}</p>
        </div>
        <ul aria-label={`Tareas cumplidas en ${fecha.format('MMMM')}`}>
          {diasDelMes.map((dia) => {
            const futuro = dia.isAfter(hoy, 'day');
            const total = cumplidas(dia);
            return (
              <li key={clave(dia)}>
                <button type="button" disabled={futuro} aria-pressed={dia.isSame(fecha, 'day')} aria-label={`${dia.format('D [de] MMMM')}: ${total} de ${tareas.length}`} title={futuro ? undefined : `${dia.format('D [de] MMMM')}: ${total} de ${tareas.length}`} onClick={() => setFecha(dia)}>
                  <i style={{ height: tareas.length ? `${(total / tareas.length) * 100}%` : 0 }} />
                </button>
                {(dia.date() === 1 || dia.date() % 5 === 0) && <small>{dia.date()}</small>}
              </li>
            );
          })}
        </ul>
      </section>

      <table className="tareas">
        <thead>
          <tr>
            <th scope="col">Tarea</th>
            {semana.map((dia) => <th key={clave(dia)} scope="col" className={dia.isSame(fecha, 'day') ? 'elegida' : ''}>{mayuscula(dia.format('dd'))} <b>{dia.date()}</b></th>)}
            <th scope="col">Últimos 30 días</th>
            <td />
          </tr>
        </thead>
        <tbody>
          {tareas.map((t) => (
            <tr key={t.id}>
              <th scope="row">{t.name}</th>
              {semana.map((dia) => (
                <td key={clave(dia)} className={dia.isSame(fecha, 'day') ? 'elegida' : ''}>
                  <button type="button" className="marca-dia" aria-pressed={hecha(dia, t.id)} aria-label={`${t.name}, ${diaCercano(dia)}`} onClick={() => marcar(dia, t.id)}><CheckOutlined /></button>
                </td>
              ))}
              <td className="constancia"><span><i style={{ width: `${constancia(t.id)}%` }} /></span>{constancia(t.id)} %</td>
              <td>
                <Popconfirm title={`¿Eliminar "${t.name}"?`} description="También se borra su historial." okText="Eliminar" okButtonProps={{ danger: true }} onConfirm={() => eliminar(t.id)}>
                  <Button type="text" icon={<DeleteOutlined />} aria-label={`Eliminar ${t.name}`} />
                </Popconfirm>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <form className="tarea-nueva" onSubmit={(e) => { e.preventDefault(); crear(); }}>
        <Input value={nueva} onChange={(e) => setNueva(e.target.value)} maxLength={100} placeholder={tareas.length ? 'Agregar otra tarea' : 'Escribe tu primera tarea diaria'} aria-label="Nueva tarea" />
        <Button type="primary" htmlType="submit" icon={<PlusOutlined />} loading={creando}>Agregar</Button>
      </form>
    </Marco>
  );
}
