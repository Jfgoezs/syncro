'use client';

import { useCallback, useEffect, useState } from 'react';
import { App, Button, Dropdown, Form, Input, InputNumber, Modal } from 'antd';
import { MoreOutlined, PlusOutlined } from '@ant-design/icons';
import { useSearchParams } from 'next/navigation';
import Marco from '@/app/components/Marco';
import dayjs, { mayuscula, numero, serie } from '@/lib/fechas';
import { enviar, pedir } from '@/lib/pedir';
import './rutinas.css';

const ultimaVez = (rutina) => rutina.exercises.map((e) => e.logs[0]?.date ?? '').sort().at(-1);

/** Barras de los últimos registros: por peso o, si el ejercicio no lo usa, por repeticiones. */
function Progreso({ logs }) {
  const medida = logs.some((l) => l.weight) ? 'weight' : 'repetitions';
  const maximo = Math.max(...logs.map((l) => l[medida] ?? 0), 1);
  const cambio = (logs[0][medida] ?? 0) - (logs.at(-1)[medida] ?? 0);
  const unidad = medida === 'weight' ? 'kg' : 'repeticiones';
  return (
    <>
      <ul className="progreso">
        {logs.toReversed().map((l) => <li key={l.id} title={`${dayjs(l.date).format('D [de] MMMM')}: ${serie(l)}`} style={{ height: `${((l[medida] ?? 0) / maximo) * 100}%` }} />)}
      </ul>
      <p className="nota">{logs.length === 1 ? 'Primer registro' : `${cambio === 0 ? `Mismo ${medida === 'weight' ? 'peso' : 'número'}` : `${numero(Math.abs(cambio))} ${unidad} ${cambio > 0 ? 'más' : 'menos'}`} en ${logs.length} registros`}</p>
    </>
  );
}

function Registro({ ejercicio, onListo }) {
  const { message } = App.useApp();
  const [historial, setHistorial] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const ultimo = ejercicio.logs[0];

  useEffect(() => {
    pedir(`/api/workouts/logs?exerciseId=${ejercicio.id}`).then((r) => r.json()).then(setHistorial).catch((e) => message.error(e.message));
  }, [ejercicio.id, message]);

  const guardar = async (datos) => {
    setGuardando(true);
    try {
      await enviar('/api/workouts/logs', { exerciseId: ejercicio.id, ...datos });
      message.success('Serie registrada');
      onListo();
    } catch (error) {
      message.error(error.message);
      setGuardando(false);
    }
  };

  return (
    <>
      <Form layout="vertical" requiredMark={false} onFinish={guardar} initialValues={{ weight: ultimo?.weight, repetitions: ultimo?.repetitions }}>
        <div className="registro-campos">
          <Form.Item name="weight" label="Peso (kg)"><InputNumber min={0} max={1000} step={2.5} placeholder="Sin peso" style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="repetitions" label="Repeticiones" rules={[{ required: true, message: 'Escribe las repeticiones' }]}><InputNumber min={1} max={1000} precision={0} style={{ width: '100%' }} /></Form.Item>
        </div>
        <Form.Item name="notes" label="Notas"><Input maxLength={300} /></Form.Item>
        <Button type="primary" htmlType="submit" block loading={guardando}>Registrar</Button>
      </Form>
      {historial?.length > 0 && (
        <section className="historial">
          <h3>Historial</h3>
          <ul>
            {historial.map((l) => <li key={l.id}><span>{mayuscula(dayjs(l.date).format('ddd D MMM'))}{l.notes && <small>{l.notes}</small>}</span><strong>{serie(l)}</strong></li>)}
          </ul>
        </section>
      )}
    </>
  );
}

export default function Rutinas() {
  const { message, modal } = App.useApp();
  const pedida = useSearchParams().get('rutina');
  const [rutinas, setRutinas] = useState(null);
  const [elegida, setElegida] = useState(pedida);
  const [creando, setCreando] = useState(null); // 'rutina' o 'ejercicio'
  const [registrando, setRegistrando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setRutinas(await (await pedir('/api/workouts/routines')).json());
    } catch (error) {
      message.error(error.message);
    }
  }, [message]);
  useEffect(() => { cargar(); }, [cargar]);

  if (!rutinas) return <Marco cargando />;
  const rutina = rutinas.find((r) => r.id === elegida) ?? rutinas[0];

  const crear = async (datos) => {
    setGuardando(true);
    try {
      const esRutina = creando === 'rutina';
      const nueva = await (await enviar(esRutina ? '/api/workouts/routines' : '/api/workouts/exercises', esRutina ? datos : { ...datos, routineId: rutina.id })).json();
      if (esRutina) setElegida(nueva.id);
      setCreando(null);
      await cargar();
    } catch (error) {
      message.error(error.message);
    }
    setGuardando(false);
  };

  const eliminar = (tipo, { id, name }) => modal.confirm({
    title: `¿Eliminar ${name}?`,
    content: tipo === 'routines' ? 'También se borran sus ejercicios y todo su historial.' : 'También se borra todo su historial.',
    okText: 'Eliminar',
    okButtonProps: { danger: true },
    icon: null,
    onOk: async () => {
      try {
        await pedir(`/api/workouts/${tipo}/${id}`, { method: 'DELETE' });
        await cargar();
      } catch (error) {
        message.error(error.message);
      }
    },
  });
  const opciones = (tipo, item) => (
    <Dropdown trigger={['click']} menu={{ items: [{ key: 'eliminar', label: `Eliminar ${tipo === 'routines' ? 'rutina' : 'ejercicio'}`, danger: true, onClick: () => eliminar(tipo, item) }] }}>
      <Button type="text" icon={<MoreOutlined />} aria-label={`Opciones de ${item.name}`} />
    </Dropdown>
  );

  const lateral = rutinas.length > 0 && (
    <section>
      <h2>Última vez</h2>
      <ul className="ultimas">
        {rutinas.map((r) => <li key={r.id}>{r.name}<small>{ultimaVez(r) ? mayuscula(dayjs(ultimaVez(r)).fromNow()) : 'Aún no la has hecho'}</small></li>)}
      </ul>
    </section>
  );

  return (
    <Marco lateral={lateral}>
      <header className="barra">
        <h1 className="solo-lector">Rutinas</h1>
        <div className="pestanas">
          {rutinas.map((r) => <button key={r.id} type="button" aria-pressed={r.id === rutina.id} onClick={() => setElegida(r.id)}>{r.name}</button>)}
        </div>
        <Button icon={<PlusOutlined />} onClick={() => setCreando('rutina')}>Nueva rutina</Button>
      </header>

      {rutina ? (
        <>
          <section className="rutina">
            <header>
              <p>{rutina.description}</p>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreando('ejercicio')}>Ejercicio</Button>
              {opciones('routines', rutina)}
            </header>
            {!rutina.exercises.length && <p className="nota">Agrega el primer ejercicio de esta rutina.</p>}
            <div className="ejercicios">
              {rutina.exercises.map((e) => (
                <article key={e.id}>
                  <header><h2>{e.name}</h2>{opciones('exercises', e)}</header>
                  <div className="ejercicio-datos">
                    <div>
                      <strong className="titular">{e.logs[0] ? numero(e.logs[0].weight || e.logs[0].repetitions) : '0'}<span> {!e.logs[0] ? 'registros' : e.logs[0].weight ? 'kg' : 'rep.'}</span></strong>
                      <p className="nota">{e.logs[0] ? `${e.logs[0].weight ? `${e.logs[0].repetitions} repeticiones, ` : ''}${dayjs(e.logs[0].date).fromNow()}` : 'Registra la primera serie'}</p>
                    </div>
                    {e.logs.length > 0 && <div><Progreso logs={e.logs} /></div>}
                  </div>
                  <Button block onClick={() => setRegistrando(e)}>Registrar serie</Button>
                </article>
              ))}
            </div>
          </section>
        </>
      ) : <p className="nota rutina">Crea tu primera rutina, por ejemplo Tren superior.</p>}

      <Modal open={Boolean(creando)} title={creando === 'ejercicio' ? `Nuevo ejercicio en ${rutina?.name}` : 'Nueva rutina'} footer={null} width={420} destroyOnHidden onCancel={() => setCreando(null)}>
        <Form layout="vertical" requiredMark={false} onFinish={crear}>
          <Form.Item name="name" label="Nombre" rules={[{ required: true, whitespace: true, message: 'Escribe un nombre' }]}><Input autoFocus maxLength={80} /></Form.Item>
          {creando === 'rutina' && <Form.Item name="description" label="Descripción"><Input maxLength={300} /></Form.Item>}
          <Button type="primary" htmlType="submit" block loading={guardando}>Crear</Button>
        </Form>
      </Modal>
      <Modal open={Boolean(registrando)} title={registrando?.name} footer={null} width={420} destroyOnHidden onCancel={() => setRegistrando(null)}>
        {registrando && <Registro key={registrando.id} ejercicio={registrando} onListo={() => { setRegistrando(null); cargar(); }} />}
      </Modal>
    </Marco>
  );
}
