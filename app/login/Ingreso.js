'use client';

import { useState } from 'react';
import { Alert, Button, Card, Divider, Form, Input, Typography } from 'antd';
import { ArrowRightOutlined } from '@ant-design/icons';
import { enviar } from '@/lib/pedir';

const { Title, Text } = Typography;

const OSCURO = { background: '#111827', borderColor: '#111827', borderRadius: '12px' };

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
    <main style={{
      minHeight: '100vh',
      background: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 20px'
    }}>
      <Title style={{ fontSize: '48px', fontWeight: 700, color: '#111827', margin: 0, letterSpacing: '-1px' }}>
        Syncro
      </Title>
      <Text style={{ fontSize: '16px', color: '#6b7280', margin: '8px 0 32px', textAlign: 'center' }}>
        Tareas, agenda y rutinas en un solo lugar
      </Text>

      <Card
        style={{ width: '100%', maxWidth: '400px', borderRadius: '24px', border: '1px solid #e5e7eb' }}
        styles={{ body: { padding: '28px' } }}
      >
        <Button
          type="primary"
          size="large"
          block
          icon={<ArrowRightOutlined />}
          iconPlacement="end"
          loading={cargando === 'demo'}
          disabled={Boolean(cargando) && cargando !== 'demo'}
          onClick={() => entrar('demo')}
          style={OSCURO}
        >
          Probar la demo
        </Button>
        <Text style={{ display: 'block', textAlign: 'center', color: '#6b7280', fontSize: '13px', marginTop: '8px' }}>
          Sin registro y con datos de ejemplo
        </Text>

        <Divider plain style={{ color: '#6b7280' }}>o con tu cuenta</Divider>

        {error && <Alert type="error" showIcon title={error} style={{ marginBottom: '16px' }} />}

        <Form
          layout="vertical"
          requiredMark={false}
          onFinish={(datos) => entrar(creando ? 'registro' : 'ingreso', datos)}
        >
          {creando && (
            <Form.Item name="name" label="Nombre" rules={[{ required: true, message: 'Escribe tu nombre' }]}>
              <Input autoComplete="name" maxLength={60} />
            </Form.Item>
          )}
          <Form.Item
            name="email"
            label="Correo"
            rules={[{ required: true, type: 'email', message: 'Escribe un correo válido' }]}
          >
            <Input type="email" autoComplete="email" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Contraseña"
            rules={[
              { required: true, message: 'Escribe tu contraseña' },
              ...(creando ? [{ min: 8, message: 'Usa al menos 8 caracteres' }] : [])
            ]}
          >
            <Input.Password autoComplete={creando ? 'new-password' : 'current-password'} />
          </Form.Item>
          <Button
            htmlType="submit"
            block
            size="large"
            loading={Boolean(cargando) && cargando !== 'demo'}
            disabled={cargando === 'demo'}
            style={{ borderRadius: '12px' }}
          >
            {creando ? 'Crear cuenta' : 'Ingresar'}
          </Button>
        </Form>

        <div style={{ textAlign: 'center', marginTop: '12px' }}>
          <Button type="link" onClick={() => { setCreando(!creando); setError(null); }}>
            {creando ? 'Ya tengo cuenta' : 'Crear una cuenta'}
          </Button>
        </div>
      </Card>
    </main>
  );
}
