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
  Progress,
  Grid,
  Calendar,
  Drawer,
  Badge
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  LineChartOutlined,
  ArrowLeftOutlined,
  CheckCircleOutlined,
  LeftOutlined,
  RightOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import Link from 'next/link';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import TasksChart from '../components/TasksChart';

dayjs.locale('es');

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

export default function TasksPage() {
  const screens = useBreakpoint();
  const [tasks, setTasks] = useState([]);
  const [dailyTasks, setDailyTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [showChart, setShowChart] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [hoveredTask, setHoveredTask] = useState(null);

  const isMobile = !screens.md;
  const isTablet = screens.md && !screens.lg;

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

  // Navegación entre días
  const goToPreviousDay = () => {
    setSelectedDate(selectedDate.subtract(1, 'day'));
  };

  const goToNextDay = () => {
    setSelectedDate(selectedDate.add(1, 'day'));
  };

  const goToToday = () => {
    setSelectedDate(dayjs());
  };

  // Función para determinar qué días tienen tareas completadas (para el calendario)
  const getDateCellRender = (date) => {
    // Aquí puedes agregar lógica para mostrar qué días tienen tareas completadas
    // Por ahora es un placeholder, puedes implementarlo según tu API
    return null;
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#ffffff' }}>
      <Header style={{
        background: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        padding: isMobile ? '0 16px' : '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 'auto',
        minHeight: isMobile ? 'auto' : '64px',
        flexWrap: 'wrap',
        gap: isMobile ? '12px' : '0'
      }}>
        <Space size={isMobile ? 8 : 16} style={{ flexWrap: 'wrap' }}>
          <Link href="/">
            <Button icon={<ArrowLeftOutlined />} type="text" size={isMobile ? "small" : "middle"}>
              Volver al inicio
            </Button>
          </Link>
          <Title level={isMobile ? 5 : 4} style={{ margin: 0, color: '#111827', fontWeight: 600 }}>
            Mis Tareas
          </Title>
        </Space>
        <Space 
          direction={isMobile ? "vertical" : "horizontal"} 
          size={isMobile ? 8 : 12}
          style={{ width: isMobile ? '100%' : 'auto' }}
        >
          <Button
            icon={<LineChartOutlined />}
            onClick={() => setShowChart(!showChart)}
            type={showChart ? 'primary' : 'default'}
            size={isMobile ? "small" : "middle"}
            block={isMobile}
          >
            {showChart ? 'Ocultar gráfico' : 'Ver gráfico'}
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
            style={{ background: '#111827', borderColor: '#111827', borderRadius: '12px' }}
            size={isMobile ? "small" : "middle"}
            block={isMobile}
          >
            Nueva tarea
          </Button>
        </Space>
      </Header>

      <Content style={{ 
        padding: isMobile ? '16px' : '24px', 
        maxWidth: '1200px', 
        margin: '0 auto', 
        width: '100%' 
      }}>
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
            styles={{ body: { padding: isMobile ? '20px' : '32px' } }}
          >
            <Space orientation="vertical" size="large" style={{ width: '100%' }}>
              {/* Header con fecha - Mejorado con navegación y calendario */}
              <div>
                <div style={{ 
                  display: 'flex', 
                  flexDirection: isMobile ? 'column' : 'row',
                  justifyContent: 'space-between', 
                  alignItems: isMobile ? 'stretch' : 'center', 
                  flexWrap: 'wrap', 
                  gap: '16px',
                  marginBottom: '16px'
                }}>
                  <div>
                    <Title level={isMobile ? 5 : 4} style={{ margin: 0, color: '#111827' }}>
                      {selectedDate.format('dddd, DD MMMM YYYY')}
                    </Title>
                    <Text type="secondary" style={{ fontSize: isMobile ? '12px' : '14px', display: 'block', marginTop: '4px' }}>
                      Organiza tus tareas del día
                    </Text>
                  </div>
                  
                  {/* Controles de navegación */}
                  <Space size={isMobile ? 8 : 12} style={{ width: isMobile ? '100%' : 'auto', justifyContent: 'space-between' }}>
                    <Button 
                      icon={<LeftOutlined />} 
                      onClick={goToPreviousDay}
                      size={isMobile ? "small" : "middle"}
                      style={{ borderRadius: '12px' }}
                    >
                      {!isMobile && "Anterior"}
                    </Button>
                    
                    <Button 
                      onClick={goToToday}
                      size={isMobile ? "small" : "middle"}
                      style={{ borderRadius: '12px' }}
                    >
                      Hoy
                    </Button>
                    
                    <Button 
                      icon={<RightOutlined />} 
                      onClick={goToNextDay}
                      size={isMobile ? "small" : "middle"}
                      style={{ borderRadius: '12px' }}
                    >
                      {!isMobile && "Siguiente"}
                    </Button>
                    
                    <Button 
                      icon={<CalendarOutlined />} 
                      onClick={() => setShowCalendar(true)}
                      size={isMobile ? "small" : "middle"}
                      style={{ borderRadius: '12px' }}
                    >
                      {!isMobile && "Calendario"}
                    </Button>
                  </Space>
                </div>
                
                {/* DatePicker alternativo (visible solo en desktop grande) */}
                {!isMobile && !isTablet && (
                  <div style={{ marginTop: '16px' }}>
                    <DatePicker
                      value={selectedDate}
                      onChange={(date) => setSelectedDate(date)}
                      format="DD/MM/YYYY"
                      style={{ borderRadius: '12px', width: '100%' }}
                      size="middle"
                      placeholder="Seleccionar fecha"
                    />
                  </div>
                )}
              </div>

              {/* Progress bar - Responsive */}
              {tasks.length > 0 && (
                <div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    marginBottom: '8px',
                    flexWrap: 'wrap',
                    gap: '4px'
                  }}>
                    <Text strong style={{ fontSize: isMobile ? '13px' : '14px', color: '#374151' }}>
                      Progreso del día
                    </Text>
                    <Text style={{ fontSize: isMobile ? '13px' : '14px', color: '#10b981', fontWeight: 500 }}>
                      {completedCount} de {tasks.length}
                    </Text>
                  </div>
                  <Progress
                    percent={progress}
                    showInfo={false}
                    strokeColor="#10b981"
                    railColor="#e5e7eb"
                    size={['100%', isMobile ? 6 : 8]}
                  />
                </div>
              )}

              {/* Lista de tareas */}
              {loading ? (
                <div style={{ textAlign: 'center', padding: isMobile ? '40px' : '60px' }}>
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
                          whileHover={{ x: isMobile ? 0 : 4 }}
                          onHoverStart={() => setHoveredTask(task.id)}
                          onHoverEnd={() => setHoveredTask(null)}
                          style={{
                            display: 'flex',
                            alignItems: isMobile ? 'flex-start' : 'center',
                            flexDirection: isMobile ? 'column' : 'row',
                            justifyContent: 'space-between',
                            padding: isMobile ? '12px 16px' : '16px 20px',
                            gap: isMobile ? '12px' : '0',
                            background: hoveredTask === task.id ? '#f9fafb' : '#ffffff',
                            borderRadius: '16px',
                            border: '1px solid #e5e7eb',
                            transition: 'all 0.2s ease',
                            cursor: 'pointer'
                          }}
                        >
                          <div style={{ 
                            display: 'flex', 
                            alignItems: isMobile ? 'flex-start' : 'center', 
                            flex: 1,
                            width: isMobile ? '100%' : 'auto'
                          }}>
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
                              style={{ flex: 1, wordBreak: 'break-word' }}
                            >
                              <Text style={{ 
                                fontSize: isMobile ? '14px' : '16px', 
                                fontWeight: 500,
                                wordBreak: 'break-word',
                                overflowWrap: 'break-word'
                              }}>
                                {task.name}
                              </Text>
                            </motion.div>
                          </div>
                          <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            style={{ width: isMobile ? '100%' : 'auto' }}
                          >
                            <Button
                              type="text"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => handleDeleteTask(task.id)}
                              style={{ 
                                opacity: hoveredTask === task.id ? 1 : 0.6,
                                width: isMobile ? '100%' : 'auto'
                              }}
                              size={isMobile ? "small" : "middle"}
                              block={isMobile}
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
                      style={{ textAlign: 'center', padding: isMobile ? '40px 20px' : '60px 20px' }}
                    >
                      <div style={{
                        width: isMobile ? '60px' : '80px',
                        height: isMobile ? '60px' : '80px',
                        borderRadius: '40px',
                        background: '#f3f4f6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 20px'
                      }}>
                        <CheckCircleOutlined style={{ fontSize: isMobile ? '24px' : '32px', color: '#9ca3af' }} />
                      </div>
                      <Text type="secondary" style={{ display: 'block', marginBottom: '16px', fontSize: isMobile ? '14px' : '15px' }}>
                        No hay tareas creadas
                      </Text>
                      <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => setModalVisible(true)}
                        style={{ background: '#111827', borderColor: '#111827', borderRadius: '12px' }}
                        size={isMobile ? "small" : "middle"}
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

        {/* Gráfico con animación - Responsive */}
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
                styles={{ body: { padding: isMobile ? '16px' : '24px' } }}
              >
                <TasksChart year={selectedDate.year()} month={selectedDate.month() + 1} />
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Drawer/Modal del Calendario */}
        {isMobile ? (
          // En móvil usar Drawer (slide desde abajo)
          <Drawer
            title="Calendario"
            placement="bottom"
            height="auto"
            onClose={() => setShowCalendar(false)}
            open={showCalendar}
            styles={{
              body: { padding: '16px' },
              header: { borderBottom: '1px solid #e5e7eb' }
            }}
          >
            <Calendar
              fullscreen={false}
              value={selectedDate}
              onSelect={(date) => {
                setSelectedDate(date);
                setShowCalendar(false);
              }}
              headerRender={({ value, onChange }) => {
                const start = 0;
                const end = 12;
                const monthOptions = [];
                let current = value.clone();
                const localeData = value.localeData();
                const months = [];
                for (let i = 0; i < 12; i++) {
                  current = current.month(i);
                  months.push(localeData.monthsShort(current));
                }

                return (
                  <div style={{ padding: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Button 
                      icon={<LeftOutlined />} 
                      onClick={() => onChange(value.clone().subtract(1, 'year'))}
                      size="small"
                    />
                    <Title level={5} style={{ margin: 0 }}>
                      {value.format('YYYY')}
                    </Title>
                    <Button 
                      icon={<RightOutlined />} 
                      onClick={() => onChange(value.clone().add(1, 'year'))}
                      size="small"
                    />
                  </div>
                );
              }}
            />
          </Drawer>
        ) : (
          // En desktop usar Modal
          <Modal
            title="Seleccionar fecha"
            open={showCalendar}
            onCancel={() => setShowCalendar(false)}
            footer={null}
            width={520}
            style={{ borderRadius: '16px' }}
            styles={{ body: { padding: '16px' } }}
          >
            <Calendar
              fullscreen={false}
              value={selectedDate}
              onSelect={(date) => {
                setSelectedDate(date);
                setShowCalendar(false);
              }}
              headerRender={({ value, onChange }) => {
                return (
                  <div style={{ padding: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Space>
                      <Button 
                        icon={<LeftOutlined />} 
                        onClick={() => onChange(value.clone().subtract(1, 'month'))}
                      />
                      <Button 
                        icon={<RightOutlined />} 
                        onClick={() => onChange(value.clone().add(1, 'month'))}
                      />
                    </Space>
                    <Title level={5} style={{ margin: 0 }}>
                      {value.format('MMMM YYYY')}
                    </Title>
                    <Button onClick={() => onChange(dayjs())}>
                      Hoy
                    </Button>
                  </div>
                );
              }}
            />
          </Modal>
        )}

        {/* Modal para nueva tarea - Responsive */}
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
          width={isMobile ? '90%' : 520}
          okText="Crear"
          cancelText="Cancelar"
        >
          <Input
            placeholder="Nombre de la tarea"
            value={newTaskName}
            onChange={(e) => setNewTaskName(e.target.value)}
            onPressEnter={handleAddTask}
            style={{ borderRadius: '12px' }}
            autoFocus
            size={isMobile ? "large" : "middle"}
          />
        </Modal>
      </Content>
    </Layout>
  );
}