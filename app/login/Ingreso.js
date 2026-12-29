'use client';

import { useState } from 'react';
import { Alert, Button, Form, Input } from 'antd';
import { enviar } from '@/lib/pedir';
import './ingreso.css';

export default function Ingreso() {
  const [creando, setCreando] = useState(false);
  const [cargando, setCargando] = useState(null);
  const [error, setError] = useState(null);

  const entrar = async (accion, datos) => {
    setCargando(accion);
    setError(null);
    try {
      await enviar(`/api/auth/${accion}`, datos);
      window.location.assign('/');
    } catch (e) {
      setError(e.message);
      setCargando(null);
    }
  };

  return (
    <main className="entrada">
      <h1 className="titular">Syncro</h1>

      <section className="entrada-demo">
        <p>Tus tareas, tu agenda y tus rutinas de ejercicio, en un solo lugar.</p>
        <Button type="primary" size="large" loading={cargando === 'demo'} disabled={Boolean(cargando) && cargando !== 'demo'} onClick={() => entrar('demo')}>
          Probar la demo
        </Button>
        <small>Sin registro y con datos de ejemplo.</small>
      </section>

      <section className="entrada-cuenta">
        <h2>{creando ? 'Crea tu cuenta' : 'Inicia sesión'}</h2>
        {error && <Alert type="error" showIcon title={error} style={{ marginBottom: '1rem' }} />}
        <Form layout="vertical" requiredMark={false} disabled={Boolean(cargando)} onFinish={(datos) => entrar(creando ? 'registro' : 'ingreso', datos)}>
          {creando && (
            <Form.Item name="name" label="Nombre" rules={[{ required: true, message: 'Escribe tu nombre' }]}>
              <Input autoComplete="name" maxLength={60} />
            </Form.Item>
          )}
          <Form.Item name="email" label="Correo" rules={[{ required: true, type: 'email', message: 'Escribe un correo válido' }]}>
            <Input type="email" autoComplete="email" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Contraseña"
            rules={[
              { required: true, message: 'Escribe tu contraseña' },
              ...(creando ? [{ min: 8, message: 'Usa al menos 8 caracteres' }] : []),
            ]}
          >
            <Input.Password autoComplete={creando ? 'new-password' : 'current-password'} />
          </Form.Item>
          <Button htmlType="submit" block loading={Boolean(cargando) && cargando !== 'demo'}>{creando ? 'Crear cuenta' : 'Entrar'}</Button>
        </Form>
        <p>
          {creando ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}
          <Button type="link" style={{ padding: 0 }} onClick={() => { setCreando(!creando); setError(null); }}>{creando ? 'Inicia sesión' : 'Crea una'}</Button>
        </p>
      </section>
    </main>
  );
}
