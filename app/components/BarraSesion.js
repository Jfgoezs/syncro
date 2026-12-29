'use client';

import { useState } from 'react';
import { Button, message } from 'antd';
import { LogoutOutlined } from '@ant-design/icons';
import { enviar } from '@/lib/pedir';

export default function BarraSesion({ nombre, esDemo }) {
  const [saliendo, setSaliendo] = useState(false);

  const salir = async () => {
    setSaliendo(true);
    try {
      await enviar('/api/auth/salida');
      window.location.assign('/login');
    } catch (error) {
      message.error(error.message);
      setSaliendo(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      padding: '6px 16px 6px 24px',
      background: '#f9fafb',
      borderBottom: '1px solid #e5e7eb',
      color: '#4b5563',
      fontSize: '13px'
    }}>
      <span>
        {esDemo
          ? 'Estás en tu copia de la demo: cambia lo que quieras, se borra en 24 horas'
          : `Hola, ${nombre}`}
      </span>
      <Button type="text" size="small" icon={<LogoutOutlined />} loading={saliendo} onClick={salir}>
        Salir
      </Button>
    </div>
  );
}
