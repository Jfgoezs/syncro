'use client';

import { useState, useEffect } from 'react';
import { Card, Spin, message } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function TasksChart({ year, month }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChartData();
  }, [year, month]);

  const loadChartData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/tasks-stats?year=${year}&month=${month}`);
      const stats = await response.json();
      
      // Obtener días del mes
      const daysInMonth = new Date(year, month, 0).getDate();
      const chartData = [];
      const endOfToday = new Date().setHours(23, 59, 59, 999);
      
      for (let day = 1; day <= daysInMonth; day++) {
        chartData.push({
          day: day,
          // Sin valor en los días que aún no llegan, para que la línea termine hoy
          completions: new Date(year, month - 1, day) > endOfToday ? null : stats[day] || 0
        });
      }
      
      setData(chartData);
    } catch (error) {
      message.error('Error al cargar el gráfico');
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Card title={`Progreso Mensual - ${month}/${year}`}>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="day" 
            label={{ value: 'Días del mes', position: 'insideBottom', offset: -5 }}
          />
          <YAxis 
            label={{ value: 'Tareas completadas', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip />
          <Line 
            type="monotone" 
            dataKey="completions" 
            stroke="#1890ff" 
            strokeWidth={2}
            dot={{ fill: '#1890ff', r: 4 }}
            activeDot={{ r: 8 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}