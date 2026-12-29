// syncro/app/workouts/page.js
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layout,
  Card,
  Button,
  Modal,
  Form,
  Input,
  message,
  Space,
  Typography,
  Spin,
  Collapse,
  InputNumber,
  Timeline,
  Row,
  Col,
  Empty,
  Tag,
  Progress,
  Grid
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  HistoryOutlined,
  SaveOutlined,
  FireOutlined,
  TrophyOutlined,
  ThunderboltOutlined
} from '@ant-design/icons';
import Link from 'next/link';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/es';

dayjs.extend(relativeTime);
dayjs.locale('es');

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

export default function WorkoutsPage() {
  const screens = useBreakpoint();
  const [routines, setRoutines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [exerciseModalVisible, setExerciseModalVisible] = useState(false);
  const [logModalVisible, setLogModalVisible] = useState(false);
  const [selectedRoutine, setSelectedRoutine] = useState(null);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [exerciseLogs, setExerciseLogs] = useState([]);
  const [newRoutineForm] = Form.useForm();
  const [newExerciseForm] = Form.useForm();
  const [logForm] = Form.useForm();
  const [hoveredExercise, setHoveredExercise] = useState(null);

  const isMobile = !screens.md;
  const isTablet = screens.md && !screens.lg;

  useEffect(() => {
    loadRoutines();
  }, []);

  const loadRoutines = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/workouts/routines');
      const data = await response.json();
      setRoutines(data);
    } catch (error) {
      message.error('Error al cargar las rutinas');
    }
    setLoading(false);
  };

  const handleCreateRoutine = async (values) => {
    try {
      const response = await fetch('/api/workouts/routines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });

      if (response.ok) {
        message.success('✅ Rutina creada');
        setModalVisible(false);
        newRoutineForm.resetFields();
        loadRoutines();
      } else {
        message.error('Error al crear la rutina');
      }
    } catch (error) {
      message.error('Error al crear la rutina');
    }
  };

  const handleDeleteRoutine = async (id) => {
    Modal.confirm({
      title: '¿Eliminar rutina?',
      content: 'Esta acción eliminará todos los ejercicios asociados y su historial.',
      okText: 'Sí, eliminar',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          const response = await fetch(`/api/workouts/routines/${id}`, {
            method: 'DELETE'
          });
          if (response.ok) {
            message.success('🗑️ Rutina eliminada');
            loadRoutines();
          }
        } catch (error) {
          message.error('Error al eliminar la rutina');
        }
      }
    });
  };

  const handleCreateExercise = async (values) => {
    try {
      const response = await fetch('/api/workouts/exercises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          routineId: selectedRoutine.id
        })
      });

      if (response.ok) {
        message.success('✨ Ejercicio agregado');
        setExerciseModalVisible(false);
        newExerciseForm.resetFields();
        loadRoutines();
      } else {
        message.error('Error al agregar el ejercicio');
      }
    } catch (error) {
      message.error('Error al agregar el ejercicio');
    }
  };

  const handleDeleteExercise = async (id) => {
    Modal.confirm({
      title: '¿Eliminar ejercicio?',
      content: 'Esto eliminará todo el historial de progreso.',
      okText: 'Sí, eliminar',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          const response = await fetch(`/api/workouts/exercises/${id}`, {
            method: 'DELETE'
          });
          if (response.ok) {
            message.success('🗑️ Ejercicio eliminado');
            loadRoutines();
          }
        } catch (error) {
          message.error('Error al eliminar el ejercicio');
        }
      }
    });
  };

  const handleAddLog = async (values) => {
    try {
      const response = await fetch('/api/workouts/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exerciseId: selectedExercise.id,
          ...values
        })
      });

      if (response.ok) {
        message.success('🎯 Progreso registrado');
        setLogModalVisible(false);
        logForm.resetFields();
        loadRoutines();
      } else {
        message.error('Error al registrar el progreso');
      }
    } catch (error) {
      message.error('Error al registrar el progreso');
    }
  };

  const viewProgress = async (exercise) => {
    setSelectedExercise(exercise);
    try {
      const response = await fetch(`/api/workouts/logs?exerciseId=${exercise.id}`);
      const logs = await response.json();
      setExerciseLogs(logs);
      setLogModalVisible(true);
    } catch (error) {
      message.error('Error al cargar el progreso');
    }
  };

  const totalExercises = routines.reduce((acc, r) => acc + (r.exercises?.length || 0), 0);
  const totalLogs = routines.reduce((acc, r) => acc + (r.exercises?.reduce((sum, e) => sum + (e.logs?.length || 0), 0) || 0), 0);

  // Componente de acciones para ejercicios (responsive)
  const ExerciseActions = ({ exercise }) => (
    <Space 
      direction={isMobile ? "vertical" : "horizontal"}
      size={isMobile ? 8 : 12}
      style={{ width: isMobile ? '100%' : 'auto' }}
    >
      <Button
        icon={<HistoryOutlined />}
        onClick={() => viewProgress(exercise)}
        style={{ borderRadius: '12px' }}
        size={isMobile ? "small" : "middle"}
        block={isMobile}
      >
        Ver progreso
      </Button>
      <Button
        type="primary"
        icon={<SaveOutlined />}
        onClick={() => {
          setSelectedExercise(exercise);
          setLogModalVisible(true);
        }}
        style={{ background: '#111827', borderColor: '#111827', borderRadius: '12px' }}
        size={isMobile ? "small" : "middle"}
        block={isMobile}
      >
        Registrar
      </Button>
      <Button 
        danger 
        icon={<DeleteOutlined />}
        onClick={() => handleDeleteExercise(exercise.id)}
        style={{ borderRadius: '12px' }}
        size={isMobile ? "small" : "middle"}
        block={isMobile}
      >
        Eliminar
      </Button>
    </Space>
  );

  const collapseItems = routines.map((routine, idx) => ({
    key: routine.id,
    label: (
      <div style={{ 
        display: 'flex', 
        flexDirection: isMobile ? 'column' : 'row',
        justifyContent: 'space-between', 
        alignItems: isMobile ? 'flex-start' : 'center', 
        gap: isMobile ? '12px' : '0',
        width: '100%' 
      }}>
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: idx * 0.05 }}
          style={{ flex: 1 }}
        >
          <Title level={isMobile ? 5 : 4} style={{ margin: 0, color: '#111827', fontWeight: 600, wordBreak: 'break-word' }}>
            {routine.name}
          </Title>
        </motion.div>
        <div onClick={(e) => e.stopPropagation()} style={{ width: isMobile ? '100%' : 'auto' }}>
          <Space 
            direction={isMobile ? "vertical" : "horizontal"} 
            size={isMobile ? 8 : 12}
            style={{ width: isMobile ? '100%' : 'auto' }}
          >
            <Button
              size={isMobile ? "small" : "middle"}
              icon={<PlusOutlined />}
              onClick={() => {
                setSelectedRoutine(routine);
                setExerciseModalVisible(true);
              }}
              style={{ borderRadius: '12px' }}
              block={isMobile}
            >
              Agregar ejercicio
            </Button>
            <Button
              size={isMobile ? "small" : "middle"}
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDeleteRoutine(routine.id)}
              style={{ borderRadius: '12px' }}
              block={isMobile}
            >
              Eliminar
            </Button>
          </Space>
        </div>
      </div>
    ),
    children: (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {routine.description && (
          <Text type="secondary" style={{ display: 'block', marginBottom: '20px', color: '#6b7280', wordBreak: 'break-word' }}>
            {routine.description}
          </Text>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <AnimatePresence>
            {routine.exercises?.map((exercise, index) => {
              const lastLog = exercise.logs?.[0];
              const progress = exercise.logs?.length || 0;
              const maxProgress = 20;
              const progressPercent = Math.min((progress / maxProgress) * 100, 100);
              
              return (
                <motion.div
                  key={exercise.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ x: isMobile ? 0 : 4 }}
                  onHoverStart={() => setHoveredExercise(exercise.id)}
                  onHoverEnd={() => setHoveredExercise(null)}
                  style={{
                    display: 'flex',
                    flexDirection: isMobile ? 'column' : 'row',
                    justifyContent: 'space-between',
                    alignItems: isMobile ? 'stretch' : 'center',
                    gap: isMobile ? '16px' : '20px',
                    padding: isMobile ? '16px' : '20px',
                    background: hoveredExercise === exercise.id ? '#f9fafb' : '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e5e7eb',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {/* Información del ejercicio */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Text strong style={{ 
                      fontSize: isMobile ? '15px' : '16px', 
                      display: 'block', 
                      marginBottom: '8px', 
                      color: '#111827',
                      wordBreak: 'break-word',
                      overflowWrap: 'break-word'
                    }}>
                      {exercise.name}
                    </Text>
                    
                    {lastLog ? (
                      <div>
                        <Text type="secondary" style={{ fontSize: '12px', color: '#6b7280', display: 'block' }}>
                          Último registro: {dayjs(lastLog.date).fromNow()}
                        </Text>
                        <div style={{ marginTop: '8px' }}>
                          <Space 
                            size={8} 
                            wrap={true}
                            direction={isMobile ? "vertical" : "horizontal"}
                            style={{ width: isMobile ? '100%' : 'auto' }}
                          >
                            <Tag color="green" style={{ borderRadius: '12px', background: '#d1fae5', color: '#065f46', border: 'none' }}>
                              Reps: {lastLog.repetitions}
                            </Tag>
                            {lastLog.weight && (
                              <Tag color="orange" style={{ borderRadius: '12px', background: '#fed7aa', color: '#92400e', border: 'none' }}>
                                Peso: {lastLog.weight} kg
                              </Tag>
                            )}
                          </Space>
                        </div>
                        {progress > 0 && (
                          <div style={{ marginTop: '12px', maxWidth: '100%' }}>
                            <Progress 
                              percent={progressPercent} 
                              size="small" 
                              strokeColor="#10b981"
                              trailColor="#e5e7eb"
                              showInfo={false}
                            />
                            <Text type="secondary" style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', display: 'block' }}>
                              {exercise._count?.logs ?? progress} registros totales
                            </Text>
                          </div>
                        )}
                      </div>
                    ) : (
                      <Text type="secondary" style={{ fontSize: '12px', color: '#9ca3af' }}>
                        Sin registros aún
                      </Text>
                    )}
                  </div>

                  {/* Botones de acción */}
                  <ExerciseActions exercise={exercise} />
                </motion.div>
              );
            })}
          </AnimatePresence>

          {(!routine.exercises || routine.exercises.length === 0) && (
            <Empty
              image={<ThunderboltOutlined style={{ fontSize: '48px', color: '#d1d5db' }} />}
              description="No hay ejercicios en esta rutina"
              style={{ padding: isMobile ? '20px' : '40px' }}
            >
              <Button
                icon={<PlusOutlined />}
                onClick={() => {
                  setSelectedRoutine(routine);
                  setExerciseModalVisible(true);
                }}
                style={{ borderRadius: '12px' }}
              >
                Agregar primer ejercicio
              </Button>
            </Empty>
          )}
        </div>
      </motion.div>
    )
  }));

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#ffffff' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#ffffff' }}>
      <Header style={{
        background: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        padding: isMobile ? '0 16px' : '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: isMobile ? 'auto' : '64px',
        minHeight: isMobile ? '60px' : '64px',
        flexWrap: 'wrap',
        gap: isMobile ? '12px' : '0'
      }}>
        <Space size={isMobile ? 8 : 16} style={{ flexWrap: 'wrap' }}>
          <Link href="/">
            <Button icon={<ArrowLeftOutlined />} type="text">
              Volver
            </Button>
          </Link>
          <Title level={isMobile ? 5 : 4} style={{ margin: 0, color: '#111827', fontWeight: 600 }}>
            Rutinas de Ejercicio
          </Title>
        </Space>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setModalVisible(true)}
          style={{ background: '#111827', borderColor: '#111827', borderRadius: '12px' }}
          size={isMobile ? "small" : "middle"}
        >
          Nueva rutina
        </Button>
      </Header>

      <Content style={{ 
        padding: isMobile ? '16px' : '24px', 
        maxWidth: '1200px', 
        margin: '0 auto', 
        width: '100%' 
      }}>
        {/* Tarjetas de estadísticas */}
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12}>
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Card 
                style={{ 
                  borderRadius: '24px', 
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                }}
                bodyStyle={{ padding: isMobile ? '16px' : '24px' }}
              >
                <Space size={isMobile ? 12 : 16}>
                  <FireOutlined style={{ fontSize: isMobile ? '20px' : '24px', color: '#f59e0b' }} />
                  <div>
                    <Text type="secondary" style={{ color: '#6b7280', fontSize: isMobile ? '12px' : '14px' }}>
                      Total rutinas
                    </Text>
                    <Title level={isMobile ? 4 : 3} style={{ margin: 0, color: '#111827' }}>
                      {routines.length}
                    </Title>
                  </div>
                </Space>
              </Card>
            </motion.div>
          </Col>
          <Col xs={24} sm={12}>
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Card 
                style={{ 
                  borderRadius: '24px', 
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                }}
                bodyStyle={{ padding: isMobile ? '16px' : '24px' }}
              >
                <Space size={isMobile ? 12 : 16}>
                  <TrophyOutlined style={{ fontSize: isMobile ? '20px' : '24px', color: '#10b981' }} />
                  <div>
                    <Text type="secondary" style={{ color: '#6b7280', fontSize: isMobile ? '12px' : '14px' }}>
                      Total ejercicios
                    </Text>
                    <Title level={isMobile ? 4 : 3} style={{ margin: 0, color: '#111827' }}>
                      {totalExercises}
                    </Title>
                  </div>
                </Space>
              </Card>
            </motion.div>
          </Col>
        </Row>

        {routines.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card 
              style={{ 
                borderRadius: '24px', 
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
              }}
              bodyStyle={{ padding: isMobile ? '20px' : '24px' }}
            >
              <Empty
                image={<FireOutlined style={{ fontSize: '48px', color: '#d1d5db' }} />}
                description="No hay rutinas creadas"
                style={{ padding: isMobile ? '20px 0' : '60px 0' }}
              >
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => setModalVisible(true)}
                  style={{ background: '#111827', borderColor: '#111827', borderRadius: '12px' }}
                >
                  Crear primera rutina
                </Button>
              </Empty>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            <Card 
              style={{ 
                borderRadius: '24px', 
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                overflow: 'hidden'
              }}
              bodyStyle={{ padding: isMobile ? '12px' : '24px' }}
            >
              <Collapse
                items={collapseItems}
                defaultActiveKey={collapseItems[0]?.key ? [collapseItems[0].key] : []}
                bordered={false}
                style={{ background: 'transparent' }}
                expandIconPlacement="end"
              />
            </Card>
          </motion.div>
        )}
      </Content>

      {/* Modal para crear rutina */}
      <Modal
        title="Nueva rutina"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          newRoutineForm.resetFields();
        }}
        footer={null}
        style={{ borderRadius: '16px' }}
        width={isMobile ? '90%' : 520}
      >
        <Form form={newRoutineForm} layout="vertical" onFinish={handleCreateRoutine}>
          <Form.Item
            name="name"
            label="Nombre de la rutina"
            rules={[{ required: true, message: 'Ingresa un nombre' }]}
          >
            <Input 
              placeholder="Ej: Rutina de fuerza, Cardio, etc." 
              style={{ borderRadius: '12px' }}
              autoFocus
            />
          </Form.Item>
          <Form.Item name="description" label="Descripción">
            <Input.TextArea 
              rows={3} 
              placeholder="Describe tu rutina" 
              style={{ borderRadius: '12px' }}
            />
          </Form.Item>
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setModalVisible(false)}>Cancelar</Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                style={{ background: '#111827', borderColor: '#111827', borderRadius: '12px' }}
              >
                Crear
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal para agregar ejercicio */}
      <Modal
        title={`Agregar ejercicio a ${selectedRoutine?.name}`}
        open={exerciseModalVisible}
        onCancel={() => {
          setExerciseModalVisible(false);
          newExerciseForm.resetFields();
        }}
        footer={null}
        style={{ borderRadius: '16px' }}
        width={isMobile ? '90%' : 520}
      >
        <Form form={newExerciseForm} layout="vertical" onFinish={handleCreateExercise}>
          <Form.Item
            name="name"
            label="Nombre del ejercicio"
            rules={[{ required: true, message: 'Ingresa un nombre' }]}
          >
            <Input 
              placeholder="Ej: Sentadillas, Press banca, etc." 
              style={{ borderRadius: '12px' }}
              autoFocus
            />
          </Form.Item>
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setExerciseModalVisible(false)}>Cancelar</Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                style={{ background: '#111827', borderColor: '#111827', borderRadius: '12px' }}
              >
                Agregar
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal para registrar progreso */}
      <Modal
        title={`Registrar progreso - ${selectedExercise?.name}`}
        open={logModalVisible}
        onCancel={() => {
          setLogModalVisible(false);
          logForm.resetFields();
          setExerciseLogs([]);
        }}
        footer={null}
        width={isMobile ? '90%' : 700}
        style={{ borderRadius: '16px' }}
      >
        <Form form={logForm} layout="vertical" onFinish={handleAddLog}>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="repetitions"
                label="Repeticiones"
                rules={[{ required: true, message: 'Ingresa las repeticiones' }]}
              >
                <InputNumber 
                  min={0} 
                  style={{ width: '100%', borderRadius: '12px' }} 
                  placeholder="Número de repeticiones" 
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="weight" label="Peso (kg)">
                <InputNumber 
                  min={0} 
                  step={0.5} 
                  style={{ width: '100%', borderRadius: '12px' }} 
                  placeholder="Peso utilizado" 
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="notes" label="Notas">
            <Input.TextArea 
              rows={2} 
              placeholder="Sensaciones, dificultad, etc." 
              style={{ borderRadius: '12px' }}
            />
          </Form.Item>
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setLogModalVisible(false)}>Cancelar</Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                style={{ background: '#111827', borderColor: '#111827', borderRadius: '12px' }}
              >
                Registrar
              </Button>
            </Space>
          </Form.Item>
        </Form>

        {exerciseLogs.length > 0 && (
          <div style={{ marginTop: '24px' }}>
            <Title level={5} style={{ color: '#111827' }}>Historial de progreso</Title>
            <Timeline
              items={exerciseLogs.slice(0, 10).map(log => ({
                children: (
                  <div>
                    <Text strong style={{ color: '#111827' }}>{dayjs(log.date).format('DD/MM/YYYY HH:mm')}</Text>
                    <div style={{ marginTop: '4px' }}>
                      <Text style={{ color: '#6b7280' }}>Repeticiones: {log.repetitions}</Text>
                      {log.weight && <Text style={{ marginLeft: '16px', color: '#6b7280' }}>Peso: {log.weight} kg</Text>}
                    </div>
                    {log.notes && <Text type="secondary" style={{ color: '#9ca3af', marginTop: '4px', display: 'block', wordBreak: 'break-word' }}>{log.notes}</Text>}
                  </div>
                )
              }))}
            />
          </div>
        )}
      </Modal>
    </Layout>
  );
}