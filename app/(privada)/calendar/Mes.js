'use client';

import dayjs, { clave, hora } from '@/lib/fechas';

const VISIBLES = 3;

export default function Mes({ fecha, eventos, onDia, onAbrir }) {
  const inicio = fecha.startOf('month').startOf('week');
  const semanas = Math.ceil((fecha.startOf('month').diff(inicio, 'day') + fecha.daysInMonth()) / 7);
  const hoy = clave(dayjs());
  const porDia = Map.groupBy(eventos, (e) => clave(dayjs(e.date)));

  return (
    <div className="mes">
      {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => <span key={d} className="mes-titulo">{d}</span>)}
      {Array.from({ length: semanas * 7 }, (_, i) => inicio.add(i, 'day')).map((dia) => {
        const lista = porDia.get(clave(dia)) ?? [];
        return (
          <div key={clave(dia)} className={[!dia.isSame(fecha, 'month') && 'fuera', clave(dia) === hoy && 'es-hoy', clave(dia) === clave(fecha) && 'elegido'].filter(Boolean).join(' ')}>
            <button type="button" className="mes-dia" aria-label={`Ver ${dia.format('D [de] MMMM')}, ${lista.length} eventos`} onClick={() => onDia(dia)}>{dia.date()}</button>
            {lista.slice(0, VISIBLES).map((e) => (
              <button key={e.id} type="button" className={`mes-evento ${e.calendar}`} title={`${hora(e.date)} ${e.title}`} onClick={() => onAbrir(e)}>{e.title}</button>
            ))}
            {lista.length > VISIBLES && <small>{lista.length - VISIBLES} más</small>}
          </div>
        );
      })}
    </div>
  );
}
