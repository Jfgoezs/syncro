'use client';

import { useState, useEffect } from 'react';
import {
  Layout,
  Card,
  Button,
  Modal,
  Form,
  Input,
  message,
  Space,
  Popconfirm,
  Typography,
  Spin,
  Collapse,
  InputNumber,
  Timeline,
  Row,
  Col,
  Empty,
  Tag
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  HistoryOutlined,
  SaveOutlined,
  FireOutlined
} from '@ant-design/icons';
import Link from 'next/link';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/es';

dayjs.extend(relativeTime);
dayjs.locale('es');

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { Panel } = Collapse;

export default function WorkoutsPage() {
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
        message.success('Rutina creada');
        setModalVisible(false);
        newRoutineForm.resetFields();
        loadRoutines();
      }
    } catch (error) {
      message.error('Error al crear la rutina');
    }
  };

const handleDeleteRoutine = async (id) => {
  try {
    // Mostrar loading
    message.loading({ content: 'Eliminando rutina...', key: 'deleteRoutine' });
    
    const response = await fetch(`/api/workouts/routines/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    
    if (response.ok) {
      message.success({ content: 'Rutina eliminada exitosamente', key: 'deleteRoutine' });
      // Recargar la lista de rutinas
      await loadRoutines();
    } else {
      message.error({ content: data.error || 'Error al eliminar la rutina', key: 'deleteRoutine' });
    }
  } catch (error) {
    console.error('Error:', error);
    message.error({ content: 'Error al eliminar la rutina', key: 'deleteRoutine' });
  }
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
        message.success('Ejercicio agregado');
        setExerciseModalVisible(false);
        newExerciseForm.resetFields();
        loadRoutines();
      }
    } catch (error) {
      message.error('Error al agregar el ejercicio');
    }
  };

  const handleDeleteExercise = async (id) => {
    try {
      const response = await fetch(`/api/workouts/exercises/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        message.success('Ejercicio eliminado');
        loadRoutines();
      }
    } catch (error) {
      message.error('Error al eliminar el ejercicio');
    }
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
        message.success('Progreso registrado');
        setLogModalVisible(false);
        logForm.resetFields();
        loadRoutines();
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

  // Convertir rutinas al formato items de Collapse
  const collapseItems = routines.map(routine => ({
    key: routine.id,
    label: (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={4} style={{ margin: 0 }}>{routine.name}</Title>
        <Space>
          <Button
            size="small"
            icon={<PlusOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedRoutine(routine);
              setExerciseModalVisible(true);
            }}
          >
            Agregar ejercicio
          </Button>
          <Popconfirm
            title="¿Eliminar rutina?"
            onConfirm={() => handleDeleteRoutine(routine.id)}
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={(e) => e.stopPropagation()}
            >
              Eliminar
            </Button>
          </Popconfirm>
        </Space>
      </div>
    ),
    children: (
      <div>
        {routine.description && (
          <Text type="secondary" style={{ display: 'block', marginBottom: '20px' }}>
            {routine.description}
          </Text>
        )}
        
        {/* Reemplazamos List con divs flex */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {routine.exercises.map(exercise => {
            const lastLog = exercise.logs?.[0];
            return (
              <div
                key={exercise.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px',
                  background: '#f9fafb',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb'
                }}
              >
                <div style={{ flex: 1 }}>
                  <Text strong style={{ fontSize: '16px', display: 'block', marginBottom: '4px' }}>
                    {exercise.name}
                  </Text>
                  {lastLog ? (
                    <Space direction="vertical" size={4}>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Último registro: {dayjs(lastLog.date).fromNow()}
                      </Text>
                      <Space size={12}>
                        <Tag color="blue">Reps: {lastLog.repetitions}</Tag>
                        {lastLog.weight && <Tag color="orange">Peso: {lastLog.weight} kg</Tag>}
                      </Space>
                    </Space>
                  ) : (
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      Sin registros aún
                    </Text>
                  )}
                </div>
                
                <Space>
                  <Button
                    icon={<HistoryOutlined />}
                    onClick={() => viewProgress(exercise)}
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
                    style={{ backgroundColor: '#10b981' }}
                  >
                    Registrar
                  </Button>
                  <Popconfirm
                    title="¿Eliminar ejercicio?"
                    onConfirm={() => handleDeleteExercise(exercise.id)}
                  >
                    <Button danger icon={<DeleteOutlined />}>
                      Eliminar
                    </Button>
                  </Popconfirm>
                </Space>
              </div>
            );
          })}
          
          {routine.exercises.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>
              <Text type="secondary">No hay ejercicios en esta rutina</Text>
            </div>
          )}
        </div>
      </div>
    )
  }));

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f9fafb' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f9fafb' }}>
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
              Volver
            </Button>
          </Link>
          <Title level={4} style={{ margin: 0, color: '#111827' }}>
            Rutinas de Ejercicio
          </Title>
        </Space>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setModalVisible(true)}
          style={{ background: '#f59e0b', borderColor: '#f59e0b' }}
        >
          Nueva rutina
        </Button>
      </Header>

      <Content style={{ padding: '24px' }}>
        {routines.length === 0 ? (
          <Card style={{ borderRadius: '16px', border: '1px solid #e5e7eb' }}>
            <Empty
              image={<FireOutlined style={{ fontSize: '64px', color: '#f59e0b' }} />}
              description="No hay rutinas creadas"
              style={{ padding: '60px 0' }}
            >
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setModalVisible(true)}
                style={{ marginTop: '16px', background: '#f59e0b', borderColor: '#f59e0b' }}
              >
                Crear primera rutina
              </Button>
            </Empty>
          </Card>
        ) : (
          <Card style={{ borderRadius: '16px', border: '1px solid #e5e7eb' }}>
            <Collapse
              items={collapseItems}
              defaultActiveKey={[collapseItems[0]?.key]}
              bordered={false}
              style={{ background: 'transparent' }}
            />
          </Card>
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
      >
        <Form form={newRoutineForm} layout="vertical" onFinish={handleCreateRoutine}>
          <Form.Item
            name="name"
            label="Nombre de la rutina"
            rules={[{ required: true, message: 'Ingresa un nombre' }]}
          >
            <Input placeholder="Ej: Rutina de fuerza, Cardio, etc." />
          </Form.Item>
          <Form.Item name="description" label="Descripción">
            <Input.TextArea rows={3} placeholder="Describe tu rutina" />
          </Form.Item>
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setModalVisible(false)}>Cancelar</Button>
              <Button type="primary" htmlType="submit" style={{ background: '#f59e0b', borderColor: '#f59e0b' }}>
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
      >
        <Form form={newExerciseForm} layout="vertical" onFinish={handleCreateExercise}>
          <Form.Item
            name="name"
            label="Nombre del ejercicio"
            rules={[{ required: true, message: 'Ingresa un nombre' }]}
          >
            <Input placeholder="Ej: Sentadillas, Press banca, etc." />
          </Form.Item>
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setExerciseModalVisible(false)}>Cancelar</Button>
              <Button type="primary" htmlType="submit" style={{ background: '#f59e0b', borderColor: '#f59e0b' }}>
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
        }}
        footer={null}
        width={700}
      >
        <Form form={logForm} layout="vertical" onFinish={handleAddLog}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="repetitions"
                label="Repeticiones"
                rules={[{ required: true, message: 'Ingresa las repeticiones' }]}
              >
                <InputNumber min={0} style={{ width: '100%' }} placeholder="Número de repeticiones" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="weight" label="Peso (kg)">
                <InputNumber min={0} step={0.5} style={{ width: '100%' }} placeholder="Peso utilizado" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="notes" label="Notas">
            <Input.TextArea rows={2} placeholder="Sensaciones, dificultad, etc." />
          </Form.Item>
          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => setLogModalVisible(false)}>Cancelar</Button>
              <Button type="primary" htmlType="submit" style={{ backgroundColor: '#10b981', borderColor: '#10b981' }}>
                Registrar
              </Button>
            </Space>
          </Form.Item>
        </Form>

        {exerciseLogs.length > 0 && (
          <div style={{ marginTop: '24px' }}>
            <Title level={5}>Historial de progreso</Title>
            <Timeline
              items={exerciseLogs.slice(0, 10).map(log => ({
                children: (
                  <div>
                    <Text strong>{dayjs(log.date).format('DD/MM/YYYY')}</Text>
                    <div>
                      <Text>Repeticiones: {log.repetitions}</Text>
                      {log.weight && <Text style={{ marginLeft: '16px' }}>Peso: {log.weight} kg</Text>}
                    </div>
                    {log.notes && <Text type="secondary">{log.notes}</Text>}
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