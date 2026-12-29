'use client';

import { useState } from 'react';
import { App, Button, DatePicker, Form, Input, Popconfirm, Segmented, TimePicker } from 'antd';
import { AlignLeftOutlined, CalendarOutlined, ClockCircleOutlined, EditOutlined, TagOutlined } from '@ant-design/icons';
import { CALENDARIOS } from '@/lib/calendarios.mjs';
import dayjs from '@/lib/fechas';
import { enviar, pedir } from '@/lib/pedir';

const HORA = { use12Hours: true, format: 'h:mm a', minuteStep: 15, showNow: false, needConfirm: false, style: { width: '100%' } };
const conHora = (dia, h) => dia.hour(h.hour()).minute(h.minute()).second(0).millisecond(0);
const etiqueta = (Icono, texto) => <span className="etiqueta"><Icono /> {texto}</span>;

/** evento: uno guardado para editar, o { date } para crear. */
export default function FormularioEvento({ evento, vertical, onListo, onCancelar }) {
  const { message } = App.useApp();
  const [guardando, setGuardando] = useState(false);
  const inicio = dayjs(evento.date);

  const hacer = async (accion, aviso) => {
    setGuardando(true);
    try {
      await accion();
      message.success(aviso);
      onListo();
    } catch (error) {
      message.error(error.message);
      setGuardando(false);
    }
  };

  const guardar = ({ dia, desde, hasta, ...datos }) => {
    const cuerpo = { ...datos, id: evento.id, date: conHora(dia, desde), endsAt: hasta ? conHora(dia, hasta) : null };
    // Un evento que cruza la medianoche termina al día siguiente
    if (hasta && !cuerpo.endsAt.isAfter(cuerpo.date) && hasta.hour() < 6) cuerpo.endsAt = cuerpo.endsAt.add(1, 'day');
    return hacer(() => enviar('/api/events', cuerpo, evento.id ? 'PUT' : 'POST'), evento.id ? 'Evento actualizado' : 'Evento creado');
  };

  return (
    <Form
      className="formulario-evento"
      colon={false}
      requiredMark={false}
      labelAlign="left"
      {...(vertical ? { layout: 'vertical' } : { labelCol: { flex: '8rem' }, wrapperCol: { flex: 1 } })}
      onFinish={guardar}
      initialValues={{
        title: evento.title,
        description: evento.description,
        calendar: evento.calendar ?? 'personal',
        dia: inicio,
        desde: inicio,
        hasta: evento.id ? evento.endsAt && dayjs(evento.endsAt) : inicio.add(1, 'hour'),
      }}
    >
      <Form.Item name="title" label={etiqueta(EditOutlined, 'Título')} rules={[{ required: true, whitespace: true, message: 'Escribe un título' }]}>
        <Input autoFocus maxLength={120} />
      </Form.Item>
      <Form.Item name="dia" label={etiqueta(CalendarOutlined, 'Fecha')} rules={[{ required: true, message: 'Elige la fecha' }]}>
        <DatePicker format="D [de] MMMM, YYYY" allowClear={false} style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item label={etiqueta(ClockCircleOutlined, 'Hora')} style={{ marginBottom: 0 }}>
        <div className="dos-horas">
          <Form.Item name="desde" rules={[{ required: true, message: 'Elige la hora' }]}><TimePicker {...HORA} allowClear={false} aria-label="Empieza" /></Form.Item>
          <span>a</span>
          <Form.Item
            name="hasta"
            dependencies={['desde']}
            rules={[({ getFieldValue }) => ({
              validator: (_, hasta) => {
                const desde = getFieldValue('desde');
                const valido = !hasta || !desde || hasta.hour() < 6 || hasta.format('HH:mm') > desde.format('HH:mm');
                return valido ? Promise.resolve() : Promise.reject(new Error('Debe ser después del inicio'));
              },
            })]}
          >
            <TimePicker {...HORA} placeholder="Sin fin" aria-label="Termina" />
          </Form.Item>
        </div>
      </Form.Item>
      <Form.Item name="calendar" label={etiqueta(TagOutlined, 'Calendario')}>
        <Segmented block options={CALENDARIOS.map((c) => ({ value: c.codigo, label: <span className={`con-punto ${c.codigo}`}>{c.nombre}</span> }))} />
      </Form.Item>
      <Form.Item name="description" label={etiqueta(AlignLeftOutlined, 'Descripción')}>
        <Input.TextArea autoSize={{ minRows: 2, maxRows: 5 }} maxLength={1000} />
      </Form.Item>
      <footer>
        {evento.id && (
          <Popconfirm title="¿Eliminar este evento?" okText="Eliminar" okButtonProps={{ danger: true }} onConfirm={() => hacer(() => pedir(`/api/events/${evento.id}`, { method: 'DELETE' }), 'Evento eliminado')}>
            <Button danger type="text">Eliminar</Button>
          </Popconfirm>
        )}
        <Button onClick={onCancelar}>Cancelar</Button>
        <Button type="primary" htmlType="submit" loading={guardando}>Guardar</Button>
      </footer>
    </Form>
  );
}
