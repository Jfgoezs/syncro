'use client';

import { useEffect, useState } from 'react';
import { App, Checkbox } from 'antd';
import Link from 'next/link';
import Marco from '@/app/components/Marco';
import dayjs, { clave, diaCercano, hora, mayuscula, serie } from '@/lib/fechas';
import { enviar, pedir } from '@/lib/pedir';
import './inicio.css';

const DIAS = 14;
const leer = async (url) => (await pedir(url)).json();

/** La rutina que lleva más tiempo sin hacerse; las que nunca se han hecho van primero. */
function siguienteRutina(rutinas) {
  const ultima = (rutina) => rutina.exercises.map((e) => e.logs[0]?.date ?? '').sort().at(-1);
  return rutinas
    .filter((r) => r.exercises.length)
    .map((r) => ({ ...r, ultima: ultima(r) }))
    .sort((a, b) => a.ultima.localeCompare(b.ultima))[0];
}

export default function Inicio() {
  const { message } = App.useApp();
  const [hoy] = useState(() => dayjs());
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    Promise.all([leer('/api/tasks'), leer(`/api/daily-tasks?date=${clave(hoy)}&days=${DIAS}`), leer('/api/events'), leer('/api/workouts/routines')])
      .then(([tareas, marcas, eventos, rutinas]) => setDatos({
        tareas,
        eventos,
        rutinas,
        hechas: new Set(marcas.filter((m) => m.completed).map((m) => `${m.date.slice(0, 10)} ${m.taskId}`)),
      }))
      .catch((error) => message.error(error.message));
  }, [hoy, message]);

  if (!datos) return <Marco cargando />;

  const { tareas, hechas, eventos, rutinas } = datos;
  const cumplidas = (dia) => tareas.filter((t) => hechas.has(`${clave(dia)} ${t.id}`)).length;
  const faltan = tareas.length - cumplidas(hoy);
  const proximos = eventos.filter((e) => dayjs(e.endsAt ?? e.date).isAfter(hoy)).slice(0, 4);
  const rutina = siguienteRutina(rutinas);

  const marcar = async (id, completed) => {
    const cambiar = (valor) => setDatos((d) => {
      const nuevas = new Set(d.hechas);
      if (valor) nuevas.add(`${clave(hoy)} ${id}`); else nuevas.delete(`${clave(hoy)} ${id}`);
      return { ...d, hechas: nuevas };
    });
    cambiar(completed);
    try {
      await enviar('/api/daily-tasks', { date: clave(hoy), taskId: id, completed });
    } catch (error) {
      cambiar(!completed);
      message.error(error.message);
    }
  };

  return (
    <Marco>
      <section className="hoy-portada">
        <h1 className="titular">{mayuscula(hoy.format('dddd'))}<br />{hoy.format('D [de] MMMM')}</h1>
        {tareas.length > 0 && (
          <div>
            <ul className="hoy-barras">
              {Array.from({ length: DIAS }, (_, i) => hoy.subtract(DIAS - 1 - i, 'day')).map((dia) => {
                const total = cumplidas(dia);
                return (
                  <li key={clave(dia)}>
                    <Link href={`/tasks?fecha=${clave(dia)}`} aria-label={`${dia.format('D [de] MMMM')}: ${total} de ${tareas.length} tareas`} title={`${mayuscula(dia.format('dddd D'))}: ${total} de ${tareas.length}`}>
                      <i style={{ height: `${(total / tareas.length) * 100}%` }} />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="nota">Tareas cumplidas cada día, últimas dos semanas</p>
          </div>
        )}
      </section>

      <div className="hoy-columnas">
        <section>
          <h2>{!tareas.length ? 'Tareas' : faltan === 0 ? 'Todo listo por hoy' : faltan === 1 ? 'Te falta una tarea' : `Te faltan ${faltan} tareas`}</h2>
          <ul className="hoy-tareas">
            {tareas.map((t) => {
              const hecha = hechas.has(`${clave(hoy)} ${t.id}`);
              return <li key={t.id}><Checkbox checked={hecha} onChange={(e) => marcar(t.id, e.target.checked)}><span className={hecha ? 'hecha' : ''}>{t.name}</span></Checkbox></li>;
            })}
          </ul>
          {!tareas.length && <p className="nota">Aún no tienes tareas.</p>}
          <Link href="/tasks">{tareas.length ? 'Ver tareas' : 'Crear la primera'}</Link>
        </section>

        <section>
          <h2>Lo que viene</h2>
          <ul className="hoy-eventos">
            {proximos.map((e) => (
              <li key={e.id} className={e.calendar}>
                <Link href={`/calendar?fecha=${clave(dayjs(e.date))}`}><strong>{e.title}</strong><span>{diaCercano(e.date)}, {hora(e.date)}</span></Link>
              </li>
            ))}
          </ul>
          {!proximos.length && <p className="nota">No tienes eventos próximos.</p>}
          <Link href="/calendar">Ver agenda</Link>
        </section>

        <section>
          <h2>{rutina ? `Sigue ${rutina.name}` : 'Rutinas'}</h2>
          {rutina ? (
            <>
              <p className="nota">{rutina.ultima ? `La hiciste por última vez ${dayjs(rutina.ultima).fromNow()}.` : 'Aún no la has hecho.'}</p>
              <ul className="hoy-ejercicios">
                {rutina.exercises.map((e) => (
                  <li key={e.id}><span>{e.name}</span><span className="nota">{e.logs[0] && serie(e.logs[0])}</span></li>
                ))}
              </ul>
            </>
          ) : <p className="nota">Aún no tienes rutinas con ejercicios.</p>}
          <Link href={rutina ? `/workouts?rutina=${rutina.id}` : '/workouts'}>{rutina ? 'Empezar' : 'Crear una rutina'}</Link>
        </section>
      </div>
    </Marco>
  );
}
