'use client';

import { useCallback, useEffect, useState } from 'react';
import { App, Button, Checkbox, Grid, Modal, Segmented, Select } from 'antd';
import { LeftOutlined, PlusOutlined, RightOutlined } from '@ant-design/icons';
import { useSearchParams } from 'next/navigation';
import Marco from '@/app/components/Marco';
import MiniMes from '@/app/components/MiniMes';
import { CALENDARIOS } from '@/lib/calendarios.mjs';
import dayjs, { clave, diaCercano, hora, mayuscula } from '@/lib/fechas';
import { pedir } from '@/lib/pedir';
import FormularioEvento from './FormularioEvento';
import Horario from './Horario';
import Mes from './Mes';
import './agenda.css';

const UNIDAD = { dia: 'day', semana: 'week', mes: 'month' };
const semanaDe = (fecha) => Array.from({ length: 7 }, (_, i) => fecha.startOf('week').add(i, 'day'));

export default function Agenda() {
  const { message } = App.useApp();
  const { md } = Grid.useBreakpoint();
  const pedida = useSearchParams().get('fecha');
  const [fecha, setFecha] = useState(() => (dayjs(pedida ?? undefined).isValid() ? dayjs(pedida ?? undefined) : dayjs()));
  const [vista, setVista] = useState(null);
  const [eventos, setEventos] = useState(null);
  const [ocultos, setOcultos] = useState([]);
  const [abierto, setAbierto] = useState(null);

  const cargar = useCallback(async () => {
    try {
      setEventos(await (await pedir('/api/events')).json());
    } catch (error) {
      message.error(error.message);
    }
  }, [message]);
  useEffect(() => { cargar(); }, [cargar]);

  if (!eventos || md === undefined) return <Marco cargando fijo />;

  // En celular siete columnas no caben: la semana es una tira de días sobre la vista de día
  const actual = vista ?? (md ? 'semana' : 'dia');
  const mostrada = !md && actual === 'semana' ? 'dia' : actual;
  const visibles = eventos.filter((e) => !ocultos.includes(e.calendar));
  const semana = semanaDe(fecha);
  const titulo = mayuscula(fecha.format('MMMM YYYY'));
  const nuevo = (date) => setAbierto({ date: date ?? fecha.hour(9).minute(0) });
  const irAlDia = (dia) => { setFecha(dia); setVista('dia'); };
  const proximos = visibles.filter((e) => dayjs(e.date).isAfter(dayjs())).slice(0, 3);

  const lateral = (
    <>
      <MiniMes key={fecha.format('YYYY-MM')} valor={fecha} onElegir={setFecha} marcados={new Set(visibles.map((e) => clave(dayjs(e.date))))} />
      <section>
        <h2>Mis calendarios</h2>
        <ul className="calendarios">
          {CALENDARIOS.map(({ codigo, nombre }) => (
            <li key={codigo} className={codigo}>
              <Checkbox checked={!ocultos.includes(codigo)} onChange={(e) => setOcultos(e.target.checked ? ocultos.filter((c) => c !== codigo) : [...ocultos, codigo])}>{nombre}</Checkbox>
            </li>
          ))}
        </ul>
      </section>
      {proximos.length > 0 && (
        <section>
          <h2>Próximos</h2>
          <ul className="proximos">
            {proximos.map((e) => <li key={e.id}><button type="button" className={`con-punto ${e.calendar}`} onClick={() => setAbierto(e)}>{e.title}<small>{diaCercano(e.date)}, {hora(e.date)}</small></button></li>)}
          </ul>
        </section>
      )}
    </>
  );

  return (
    <Marco lateral={lateral} fijo>
      <header className="barra agenda-barra">
        <h1 className="titular">{titulo}</h1>
        <Select
          className="buscar"
          value={null}
          placeholder="Buscar un evento"
          showSearch={{ optionFilterProp: 'label' }}
          suffixIcon={null}
          notFoundContent="No hay eventos con ese nombre"
          options={eventos.map((e) => ({ value: e.id, label: e.title, cuando: dayjs(e.date).format('D MMM YYYY') }))}
          optionRender={({ data }) => <>{data.label} <small className="nota">{data.cuando}</small></>}
          onChange={(id) => { const e = eventos.find((x) => x.id === id); setFecha(dayjs(e.date)); setAbierto(e); }}
        />
        <Segmented value={mostrada} onChange={setVista} options={[{ value: 'dia', label: 'Día' }, ...(md ? [{ value: 'semana', label: 'Semana' }] : []), { value: 'mes', label: 'Mes' }]} />
        <div className="mover">
          <Button icon={<LeftOutlined />} aria-label="Anterior" onClick={() => setFecha(fecha.subtract(1, UNIDAD[mostrada]))} />
          <Button onClick={() => setFecha(dayjs())}>Hoy</Button>
          <Button icon={<RightOutlined />} aria-label="Siguiente" onClick={() => setFecha(fecha.add(1, UNIDAD[mostrada]))} />
        </div>
        <Button type="primary" icon={<PlusOutlined />} aria-label="Nuevo evento" onClick={() => nuevo()}>{md && 'Nuevo evento'}</Button>
      </header>

      {!md && mostrada === 'dia' && (
        <div className="tira">
          {semana.map((dia) => (
            <button key={clave(dia)} type="button" aria-pressed={dia.isSame(fecha, 'day')} aria-label={dia.format('dddd D')} onClick={() => setFecha(dia)}>{dia.format('dd')[0].toUpperCase()}<b>{dia.date()}</b></button>
          ))}
        </div>
      )}
      {mostrada === 'mes'
        ? <Mes fecha={fecha} eventos={visibles} onDia={irAlDia} onAbrir={setAbierto} />
        : <Horario key={mostrada} dias={mostrada === 'dia' ? [fecha] : semana} eventos={visibles} onCrear={nuevo} onAbrir={setAbierto} onDia={irAlDia} />}

      <Modal open={Boolean(abierto)} title={abierto?.id ? 'Editar evento' : 'Nuevo evento'} footer={null} width={480} destroyOnHidden onCancel={() => setAbierto(null)}>
        {abierto && <FormularioEvento vertical={!md} key={abierto.id ?? 'nuevo'} evento={abierto} onCancelar={() => setAbierto(null)} onListo={() => { setAbierto(null); cargar(); }} />}
      </Modal>
    </Marco>
  );
}
