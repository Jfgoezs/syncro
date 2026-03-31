'use client';

import { useState, useEffect } from 'react';
import {
  Layout,
  List,
  Checkbox,
  Button,
  Modal,
  Input,
  message,
  Card,
  Space,
  Typography,
  Spin,
  DatePicker,
  Alert
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  LineChartOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import Link from 'next/link';
import dayjs from 'dayjs';
import TasksChart from '../components/TasksChart';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [dailyTasks, setDailyTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [showChart, setShowChart] = useState(false);

  // Cargar tareas y tareas diarias
  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Cargar tareas fijas
      const tasksRes = await fetch('/api/tasks');
      const tasksData = await tasksRes.json();
      setTasks(tasksData);

      // Cargar tareas diarias para la fecha seleccionada
      const dailyRes = await fetch(`/api/daily-tasks?date=${selectedDate.format('YYYY-MM-DD')}`);
      const dailyData = await dailyRes.json();
      setDailyTasks(dailyData);
    } catch (error) {
      message.error('Error al cargar los datos');
    }
    setLoading(false);
  };

  const handleTaskToggle = async (taskId, completed) => {
    try {
      const response = await fetch('/api/daily-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate.format('YYYY-MM-DD'),
          taskId,
          completed
        })
      });

      if (response.ok) {
        loadData();
        message.success(completed ? 'Tarea completada' : 'Tarea marcada como pendiente');
      }
    } catch (error) {
      message.error('Error al actualizar la tarea');
    }
  };

  const handleAddTask = async () => {
    if (!newTaskName.trim()) {
      message.warning('Por favor ingresa un nombre para la tarea');
      return;
    }

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTaskName })
      });

      if (response.ok) {
        message.success('Tarea creada exitosamente');
        setModalVisible(false);
        setNewTaskName('');
        loadData();
      }
    } catch (error) {
      message.error('Error al crear la tarea');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        message.success('Tarea eliminada');
        loadData();
      }
    } catch (error) {
      message.error('Error al eliminar la tarea');
    }
  };

  const getTaskCompletion = (taskId) => {
    const dailyTask = dailyTasks.find(dt => dt.taskId === taskId);
    return dailyTask ? dailyTask.completed : false;
  };

  const completedCount = tasks.filter(task => getTaskCompletion(task.id)).length;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{
        background: 'rgba(255, 255, 255, 0.95)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Space>
          <Link href="/">
            <Button icon={<ArrowLeftOutlined />} type="text">
              Volver al inicio
            </Button>
          </Link>
          <Title level={4} style={{ margin: 0, color: '#1890ff' }}>
            Mis Tareas
          </Title>
        </Space>
        <Space>
          <Button
            icon={<LineChartOutlined />}
            onClick={() => setShowChart(!showChart)}
            type={showChart ? 'primary' : 'default'}
          >
            {showChart ? 'Ocultar gráfico' : 'Ver gráfico'}
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
          >
            Nueva tarea
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: '24px' }}>
        <Card>
          <Space orientation="vertical" size="large" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Title level={4}>Fecha: {selectedDate.format('DD/MM/YYYY')}</Title>
              <DatePicker
                value={selectedDate}
                onChange={(date) => setSelectedDate(date)}
                format="DD/MM/YYYY"
              />
            </div>

            <Alert
              title={`Progreso del día: ${completedCount} de ${tasks.length} tareas completadas`}
              type={completedCount === tasks.length ? 'success' : 'info'}
              showIcon
            />

            {loading ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin size="large" />
              </div>
            ) : (
              <List
                dataSource={tasks}
                renderItem={(task) => (
                  <List.Item
                    actions={[
                      <Button
                        key="delete"
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDeleteTask(task.id)}
                      >
                        Eliminar
                      </Button>
                    ]}
                  >
                    <Checkbox
                      checked={getTaskCompletion(task.id)}
                      onChange={(e) => handleTaskToggle(task.id, e.target.checked)}
                      style={{ marginRight: '12px' }}
                    />
                    <Text
                      style={{
                        fontSize: '16px',
                        textDecoration: getTaskCompletion(task.id) ? 'line-through' : 'none',
                        color: getTaskCompletion(task.id) ? '#999' : '#000'
                      }}
                    >
                      {task.name}
                    </Text>
                  </List.Item>
                )}
              />
            )}
          </Space>
        </Card>

        {showChart && (
          <Card style={{ marginTop: '24px' }}>
            <TasksChart year={selectedDate.year()} month={selectedDate.month() + 1} />
          </Card>
        )}

        <Modal
          title="Crear nueva tarea"
          open={modalVisible}
          onOk={handleAddTask}
          onCancel={() => {
            setModalVisible(false);
            setNewTaskName('');
          }}
        >
          <Input
            placeholder="Nombre de la tarea"
            value={newTaskName}
            onChange={(e) => setNewTaskName(e.target.value)}
            onPressEnter={handleAddTask}
          />
        </Modal>
      </Content>
    </Layout>
  );
}