// syncro/app/tasks/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layout,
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
  Alert,
  Progress
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  LineChartOutlined,
  ArrowLeftOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined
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
  const [hoveredTask, setHoveredTask] = useState(null);

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const tasksRes = await fetch('/api/tasks');
      const tasksData = await tasksRes.json();
      setTasks(tasksData);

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
        message.success(completed ? '✨ Tarea completada' : 'Tarea marcada como pendiente');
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
        message.success('✅ Tarea creada exitosamente');
        setModalVisible(false);
        setNewTaskName('');
        loadData();
      }
    } catch (error) {
      message.error('Error al crear la tarea');
    }
  };

  const handleDeleteTask = async (taskId) => {
    Modal.confirm({
      title: '¿Eliminar tarea?',
      content: 'Esta acción no se puede deshacer.',
      okText: 'Sí, eliminar',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          const response = await fetch(`/api/tasks/${taskId}`, {
            method: 'DELETE'
          });

          if (response.ok) {
            message.success('🗑️ Tarea eliminada');
            loadData();
          } else {
            const error = await response.json();
            message.error(error.error || 'Error al eliminar la tarea');
          }
        } catch (error) {
          console.error('Error:', error);
          message.error('Error al eliminar la tarea');
        }
      }
    });
  };

  const getTaskCompletion = (taskId) => {
    const dailyTask = dailyTasks.find(dt => dt.taskId === taskId);
    return dailyTask ? dailyTask.completed : false;
  };

  const completedCount = tasks.filter(task => getTaskCompletion(task.id)).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  return (
    <Layout style={{ minHeight: '100vh', background: '#ffffff' }}>
      <Header style={{
        background: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '64px'
      }}>
        <Space>
          <Link href="/">
            <Button icon={<ArrowLeftOutlined />} type="text">
              Volver al inicio
            </Button>
          </Link>
          <Title level={4} style={{ margin: 0, color: '#111827', fontWeight: 600 }}>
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
            style={{ background: '#111827', borderColor: '#111827' }}
          >
            Nueva tarea
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card
            style={{
              borderRadius: '24px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
            }}
            styles={{ body: { padding: '32px' } }}
          >
            <Space orientation="vertical" size="large" style={{ width: '100%' }}>
              {/* Header con fecha */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <Title level={4} style={{ margin: 0, color: '#111827' }}>
                    {selectedDate.format('dddd, DD MMMM YYYY')}
                  </Title>
                  <Text type="secondary" style={{ fontSize: '14px' }}>
                    Organiza tus tareas del día
                  </Text>
                </div>
                <DatePicker
                  value={selectedDate}
                  onChange={(date) => setSelectedDate(date)}
                  format="DD/MM/YYYY"
                  style={{ borderRadius: '12px' }}
                />
              </div>

              {/* Progress bar minimal */}
              {tasks.length > 0 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <Text strong style={{ fontSize: '14px', color: '#374151' }}>
                      Progreso del día
                    </Text>
                    <Text style={{ fontSize: '14px', color: '#10b981', fontWeight: 500 }}>
                      {completedCount} de {tasks.length}
                    </Text>
                  </div>
                  <Progress
                    percent={progress}
                    showInfo={false}
                    strokeColor="#10b981"
                    railColor="#e5e7eb"
                    size={8}
                  />
                </div>
              )}

              {/* Lista de tareas */}
              {loading ? (
                <div style={{ textAlign: 'center', padding: '60px' }}>
                  <Spin size="large" />
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <AnimatePresence>
                    {tasks.map((task, index) => {
                      const isCompleted = getTaskCompletion(task.id);
                      return (
                        <motion.div
                          key={task.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.05, duration: 0.2 }}
                          whileHover={{ x: 4 }}
                          onHoverStart={() => setHoveredTask(task.id)}
                          onHoverEnd={() => setHoveredTask(null)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '16px 20px',
                            background: hoveredTask === task.id ? '#f9fafb' : '#ffffff',
                            borderRadius: '16px',
                            border: '1px solid #e5e7eb',
                            transition: 'all 0.2s ease',
                            cursor: 'pointer'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                            <motion.div
                              whileTap={{ scale: 0.95 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleTaskToggle(task.id, !isCompleted);
                              }}
                            >
                              <Checkbox
                                checked={isCompleted}
                                style={{ marginRight: '14px' }}
                              />
                            </motion.div>
                            <motion.div
                              animate={{
                                textDecoration: isCompleted ? 'line-through' : 'none',
                                color: isCompleted ? '#9ca3af' : '#111827'
                              }}
                              transition={{ duration: 0.2 }}
                              style={{ flex: 1 }}
                            >
                              <Text style={{ fontSize: '16px', fontWeight: 500 }}>
                                {task.name}
                              </Text>
                            </motion.div>
                          </div>
                          <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <Button
                              type="text"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => handleDeleteTask(task.id)}
                              style={{ opacity: hoveredTask === task.id ? 1 : 0.6 }}
                            >
                              Eliminar
                            </Button>
                          </motion.div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {tasks.length === 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      style={{ textAlign: 'center', padding: '60px 20px' }}
                    >
                      <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '40px',
                        background: '#f3f4f6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 20px'
                      }}>
                        <CheckCircleOutlined style={{ fontSize: '32px', color: '#9ca3af' }} />
                      </div>
                      <Text type="secondary" style={{ display: 'block', marginBottom: '16px', fontSize: '15px' }}>
                        No hay tareas creadas
                      </Text>
                      <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => setModalVisible(true)}
                        style={{ background: '#111827', borderColor: '#111827', borderRadius: '12px' }}
                      >
                        Crear primera tarea
                      </Button>
                    </motion.div>
                  )}
                </div>
              )}
            </Space>
          </Card>
        </motion.div>

        {/* Gráfico con animación */}
        <AnimatePresence>
          {showChart && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card
                style={{
                  marginTop: '24px',
                  borderRadius: '24px',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                }}
              >
                <TasksChart year={selectedDate.year()} month={selectedDate.month() + 1} />
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal para nueva tarea */}
        <Modal
          title="Crear nueva tarea"
          open={modalVisible}
          onOk={handleAddTask}
          onCancel={() => {
            setModalVisible(false);
            setNewTaskName('');
          }}
          okButtonProps={{ style: { background: '#111827', borderColor: '#111827' } }}
          style={{ borderRadius: '16px' }}
        >
          <Input
            placeholder="Nombre de la tarea"
            value={newTaskName}
            onChange={(e) => setNewTaskName(e.target.value)}
            onPressEnter={handleAddTask}
            style={{ borderRadius: '12px' }}
            autoFocus
          />
        </Modal>
      </Content>
    </Layout>
  );
}