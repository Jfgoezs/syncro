'use client';

import { useEffect, useRef, useState } from 'react';
import dayjs, { clave, hora, horario, mayuscula } from '@/lib/fechas';
import { repartir } from '@/lib/horario.mjs';

const ALTO_HORA = 68;
const SIN_FIN = 60; // Minutos que ocupa en pantalla un evento sin hora de fin
const MINIMO = 30;
const minutos = (fecha) => fecha.hour() * 60 + fecha.minute();
const px = (min) => (min / 60) * ALTO_HORA;

/** Un evento puede cruzar la medianoche: cada día muestra solo su parte. */
function eventosDelDia(eventos, dia) {
  const inicioDia = dia.startOf('day');
  const finDia = inicioDia.add(1, 'day');
  return repartir(eventos.flatMap((evento) => {
    const desde = dayjs(evento.date);
    const hasta = evento.endsAt ? dayjs(evento.endsAt) : desde.add(SIN_FIN, 'minute');
    if (!desde.isBefore(finDia) || !hasta.isAfter(inicioDia)) return [];
    const inicio = desde.isBefore(inicioDia) ? 0 : minutos(desde);
    const fin = hasta.isBefore(finDia) ? minutos(hasta) : 1440;
    return [{ evento, inicio, fin: Math.min(1440, Math.max(fin, inicio + MINIMO)) }];
  }));
}

export default function Horario({ dias, eventos, onCrear, onAbrir, onDia }) {
  const contenedor = useRef(null);
  const [ahora, setAhora] = useState(() => dayjs());

  useEffect(() => {
    const reloj = setInterval(() => setAhora(dayjs()), 60_000);
    contenedor.current.scrollTop = px(6.75 * 60);
    return () => clearInterval(reloj);
  }, []);

  const crearEn = (dia, clic) => {
    const min = (clic.nativeEvent.offsetY / ALTO_HORA) * 60;
    onCrear(dia.startOf('day').add(Math.floor(min / 30) * 30, 'minute'));
  };
  const hayHoy = dias.some((dia) => dia.isSame(ahora, 'day'));

  return (
    <div className="horario" ref={contenedor} style={{ '--dias': dias.length }}>
      <header>
        <span />
        {dias.map((dia) => (
          <button key={clave(dia)} type="button" className={dia.isSame(ahora, 'day') ? 'es-hoy' : ''} onClick={() => onDia(dia)}>
            {mayuscula(dia.format(dias.length === 1 ? 'dddd' : 'ddd').replace('.', ''))} <b>{dia.date()}</b>
          </button>
        ))}
      </header>
      <div className="horario-cuerpo" style={{ height: px(1440), backgroundSize: `100% ${ALTO_HORA}px` }}>
        <div className="horas" aria-hidden="true">
          {Array.from({ length: 23 }, (_, i) => <span key={i} style={{ top: px((i + 1) * 60) }}>{hora(dayjs().startOf('day').add(i + 1, 'hour')).replace(':00', '')}</span>)}
        </div>
        {dias.map((dia) => (
          <div key={clave(dia)} className={dias.length > 1 && dia.isSame(ahora, 'day') ? 'columna es-hoy' : 'columna'} onClick={(e) => e.target === e.currentTarget && crearEn(dia, e)}>
            {eventosDelDia(eventos, dia).map(({ evento, inicio, fin, columna, columnas }) => {
              const alto = px(fin - inicio) - 3;
              return (
                <button
                  key={evento.id}
                  type="button"
                  className={`evento ${evento.calendar}${alto < 55 ? ' corto' : ''}`}
                  style={{ top: px(inicio), height: alto, left: `calc(${(columna / columnas) * 100}% + 3px)`, width: `calc(${100 / columnas}% - 6px)` }}
                  aria-label={`${evento.title}, ${horario(evento)}`}
                  onClick={() => onAbrir(evento)}
                >
                  <span>{hora(evento.date)}</span>
                  <strong>{evento.title}</strong>
                  {alto > 90 && <p>{evento.description}</p>}
                </button>
              );
            })}
          </div>
        ))}
        {hayHoy && <div className="ahora" style={{ top: px(minutos(ahora)) }}><span>{hora(ahora)}</span></div>}
      </div>
    </div>
  );
}
