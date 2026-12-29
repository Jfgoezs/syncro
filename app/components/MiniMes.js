'use client';

import { useState } from 'react';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import dayjs, { clave, mayuscula } from '@/lib/fechas';
import './minimes.css';

/** Mes pequeño para elegir un día. marcados: días con un punto; hasta: último día disponible. */
export default function MiniMes({ valor, onElegir, marcados, hasta }) {
  const [mes, setMes] = useState(valor.startOf('month'));
  const inicio = mes.startOf('week');
  const semanas = Math.ceil((mes.diff(inicio, 'day') + mes.daysInMonth()) / 7);
  const dias = Array.from({ length: semanas * 7 }, (_, i) => inicio.add(i, 'day'));
  const elegido = clave(valor);
  const hoy = clave(dayjs());

  return (
    <section className="minimes">
      <header>
        <strong>{mayuscula(mes.format('MMMM YYYY'))}</strong>
        <Button type="text" size="small" icon={<LeftOutlined />} aria-label="Mes anterior" onClick={() => setMes(mes.subtract(1, 'month'))} />
        <Button type="text" size="small" icon={<RightOutlined />} aria-label="Mes siguiente" disabled={hasta && !mes.isBefore(hasta, 'month')} onClick={() => setMes(mes.add(1, 'month'))} />
      </header>
      <div>
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i} aria-hidden="true">{d}</span>)}
        {dias.map((dia) => {
          const id = clave(dia);
          return (
            <button
              key={id}
              type="button"
              disabled={hasta && dia.isAfter(hasta, 'day')}
              className={[!dia.isSame(mes, 'month') && 'fuera', id === hoy && 'hoy', marcados?.has(id) && 'marcado'].filter(Boolean).join(' ')}
              aria-pressed={id === elegido}
              aria-label={dia.format('dddd D [de] MMMM')}
              onClick={() => onElegir(dia)}
            >
              {dia.date()}
            </button>
          );
        })}
      </div>
    </section>
  );
}
