'use client';

import { useState, useEffect } from 'react';
import {
  Layout,
  Card,
  Button,
  Modal,
  Form,
  Input,
  DatePicker,
  TimePicker,
  message,
  Badge,
  Typography,
  Space,
  Popconfirm,
  Tag,
  Row,
  Col,
  Segmented,
  Empty,
  Tooltip
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  ClockCircleOutlined,
  EditOutlined,
  CalendarOutlined,
  UnorderedListOutlined,
  MailOutlined,
  CheckCircleOutlined,
  CloseOutlined
} from '@ant-design/icons';
import Link from 'next/link';
import dayjs from 'dayjs';
import locale from 'antd/es/date-picker/locale/es_ES';
import 'dayjs/locale/es';

dayjs.locale('es');

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;

export default function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [viewMode, setViewMode] = useState('month');
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/events');
      const data = await response.json();
      setEvents(data);
    } catch (error) {
      message.error('Error al cargar los eventos');
    }
    setLoading(false);
  };

  const handleSaveEvent = async (values) => {
    try {
      // Combinar fecha y hora seleccionadas
      let eventDateTime;
      if (values.time) {
        // Si se seleccionó hora con TimePicker
        eventDateTime = dayjs(values.date)
          .hour(values.time.hour())
          .minute(values.time.minute())
          .second(0);
      } else {
        eventDateTime = dayjs(values.date);
      }

      const eventData = {
        title: values.title,
        description: values.description,
        date: eventDateTime.toISOString()
      };

      let response;
      if (editingEvent) {
        response = await fetch('/api/events', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingEvent.id, ...eventData })
        });
      } else {
        response = await fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(eventData)
        });
      }

      if (response.ok) {
        message.success(editingEvent ? 'Evento actualizado' : 'Evento creado');
        setModalVisible(false);
        form.resetFields();
        setEditingEvent(null);
        loadEvents();
      } else {
        message.error('Error al guardar el evento');
      }
    } catch (error) {
      message.error('Error al guardar el evento');
    }
  };

  const handleDeleteEvent = async (id) => {
    try {
      const response = await fetch(`/api/events/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        message.success('Evento eliminado');
        loadEvents();
      } else {
        message.error('Error al eliminar el evento');
      }
    } catch (error) {
      message.error('Error al eliminar el evento');
    }
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    const eventDate = dayjs(event.date);
    form.setFieldsValue({
      title: event.title,
      description: event.description,
      date: eventDate,
      time: eventDate // Para TimePicker
    });
    setModalVisible(true);
  };

  const handleOpenCreateModal = (dateTime = null) => {
    setEditingEvent(null);
    if (dateTime) {
      form.setFieldsValue({
        date: dateTime,
        time: dateTime
      });
    } else {
      form.setFieldsValue({
        date: dayjs(),
        time: dayjs().hour(9).minute(0) // Hora por defecto: 9:00 AM
      });
    }
    setModalVisible(true);
  };

  const getEventsForDate = (date) => {
    return events.filter(event => 
      dayjs(event.date).format('YYYY-MM-DD') === date.format('YYYY-MM-DD')
    );
  };

  const renderMonthView = () => {
    const startOfMonth = selectedDate.startOf('month');
    const endOfMonth = selectedDate.endOf('month');
    const startDate = startOfMonth.startOf('week');
    const endDate = endOfMonth.endOf('week');
    
    const days = [];
    let currentDate = startDate;
    
    while (currentDate.isBefore(endDate) || currentDate.isSame(endDate, 'day')) {
      days.push(currentDate);
      currentDate = currentDate.add(1, 'day');
    }

    const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

    return (
      <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          borderBottom: '1px solid #e5e7eb',
          background: '#f9fafb'
        }}>
          {weekDays.map(day => (
            <div key={day} style={{
              padding: '12px 8px',
              textAlign: 'center',
              fontWeight: 500,
              fontSize: '13px',
              color: '#6b7280'
            }}>
              {day}
            </div>
          ))}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          backgroundColor: '#ffffff'
        }}>
          {days.map((day, index) => {
            const dayEvents = getEventsForDate(day);
            const isCurrentMonth = day.month() === selectedDate.month();
            const isToday = day.format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD');
            
            return (
              <div
                key={index}
                style={{
                  minHeight: '120px',
                  borderRight: index % 7 !== 6 ? '1px solid #e5e7eb' : 'none',
                  borderBottom: '1px solid #e5e7eb',
                  padding: '8px',
                  background: isCurrentMonth ? '#ffffff' : '#f9fafb',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                onClick={() => handleOpenCreateModal(day)}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '8px'
                }}>
                  <Text style={{
                    fontSize: '14px',
                    fontWeight: isToday ? 700 : 400,
                    color: isToday ? '#10b981' : (isCurrentMonth ? '#111827' : '#9ca3af'),
                    background: isToday ? '#d1fae5' : 'transparent',
                    padding: '2px 6px',
                    borderRadius: '8px',
                    display: 'inline-block'
                  }}>
                    {day.date()}
                  </Text>
                  {dayEvents.length > 0 && (
                    <Badge 
                      count={dayEvents.length} 
                      style={{ 
                        backgroundColor: '#10b981',
                        fontSize: '10px',
                        height: '18px',
                        minWidth: '18px',
                        lineHeight: '18px'
                      }}
                    />
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {dayEvents.slice(0, 3).map(event => (
                    <div
                      key={event.id}
                      style={{
                        background: '#f3f4f6',
                        borderRadius: '6px',
                        padding: '4px 6px',
                        fontSize: '11px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        borderLeft: `3px solid ${getEventColor(event.title)}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditEvent(event);
                      }}
                    >
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <div style={{ fontWeight: 500, color: '#111827' }}>
                          {dayjs(event.date).format('HH:mm')}
                        </div>
                        <div style={{ color: '#6b7280', fontSize: '10px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {event.title}
                        </div>
                      </div>
                      <Popconfirm
                        title="¿Eliminar evento?"
                        description="Esta acción no se puede deshacer"
                        onConfirm={(e) => {
                          e.stopPropagation();
                          handleDeleteEvent(event.id);
                        }}
                        okText="Sí"
                        cancelText="No"
                      >
                        <CloseOutlined 
                          style={{ 
                            fontSize: '10px', 
                            color: '#9ca3af',
                            cursor: 'pointer',
                            padding: '4px',
                            borderRadius: '4px',
                            opacity: 0,
                            transition: 'opacity 0.2s'
                          }}
                          className="delete-icon"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </Popconfirm>
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <Text style={{ fontSize: '10px', color: '#9ca3af', textAlign: 'center' }}>
                      +{dayEvents.length - 3} más
                    </Text>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    const startOfWeek = selectedDate.startOf('week');
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(startOfWeek.add(i, 'day'));
    }

    const hours = Array.from({ length: 24 }, (_, i) => i);

    return (
      <div style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e5e7eb', overflow: 'auto', maxHeight: '70vh' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '60px repeat(7, 1fr)',
          borderBottom: '1px solid #e5e7eb',
          background: '#f9fafb',
          position: 'sticky',
          top: 0,
          zIndex: 10
        }}>
          <div style={{ padding: '12px 8px', textAlign: 'center', fontWeight: 500, fontSize: '12px', color: '#6b7280' }}>
            Hora
          </div>
          {days.map(day => (
            <div key={day.format('YYYY-MM-DD')} style={{
              padding: '12px 8px',
              textAlign: 'center',
              borderRight: '1px solid #e5e7eb',
              background: day.format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD') ? '#d1fae5' : 'transparent'
            }}>
              <div style={{ fontWeight: 600, fontSize: '14px', color: '#111827' }}>
                {day.format('ddd')}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                {day.date()}
              </div>
            </div>
          ))}
        </div>

        {hours.map(hour => (
          <div key={hour} style={{
            display: 'grid',
            gridTemplateColumns: '60px repeat(7, 1fr)',
            borderBottom: '1px solid #e5e7eb',
            minHeight: '60px'
          }}>
            <div style={{
              padding: '8px',
              fontSize: '11px',
              color: '#9ca3af',
              textAlign: 'center',
              borderRight: '1px solid #e5e7eb',
              background: '#f9fafb'
            }}>
              {`${hour.toString().padStart(2, '0')}:00`}
            </div>
            {days.map(day => {
              const eventsAtHour = getEventsForDate(day).filter(event => 
                dayjs(event.date).hour() === hour
              );
              
              return (
                <div
                  key={day.format('YYYY-MM-DD')}
                  style={{
                    padding: '4px',
                    borderRight: '1px solid #e5e7eb',
                    cursor: 'pointer',
                    background: day.format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD') ? '#fefce8' : 'transparent'
                  }}
                  onClick={() => handleOpenCreateModal(day.hour(hour).minute(0))}
                >
                  {eventsAtHour.map(event => (
                    <div
                      key={event.id}
                      style={{
                        background: '#f3f4f6',
                        borderRadius: '6px',
                        padding: '4px 6px',
                        marginBottom: '4px',
                        fontSize: '11px',
                        cursor: 'pointer',
                        borderLeft: `3px solid ${getEventColor(event.title)}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditEvent(event);
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500, color: '#111827' }}>
                          {dayjs(event.date).format('HH:mm')}
                        </div>
                        <div style={{ color: '#6b7280', fontSize: '10px' }}>
                          {event.title}
                        </div>
                      </div>
                      <Popconfirm
                        title="¿Eliminar evento?"
                        onConfirm={(e) => {
                          e.stopPropagation();
                          handleDeleteEvent(event.id);
                        }}
                        okText="Sí"
                        cancelText="No"
                      >
                        <CloseOutlined 
                          style={{ fontSize: '10px', color: '#9ca3af', cursor: 'pointer' }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </Popconfirm>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  const getEventColor = (title) => {
    const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec489a'];
    let hash = 0;
    for (let i = 0; i < title.length; i++) {
      hash = ((hash << 5) - hash) + title.charCodeAt(i);
      hash |= 0;
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const upcomingEvents = events
    .filter(event => dayjs(event.date).isAfter(dayjs()))
    .sort((a, b) => dayjs(a.date).diff(dayjs(b.date)))
    .slice(0, 5);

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
            Agenda
          </Title>
        </Space>
        <Space>
          <Segmented
            value={viewMode}
            onChange={setViewMode}
            options={[
              { label: <UnorderedListOutlined />, value: 'month' },
              { label: <CalendarOutlined />, value: 'week' }
            ]}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => handleOpenCreateModal()}
            style={{ background: '#111827', borderColor: '#111827' }}
          >
            Nuevo evento
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: '24px' }}>
        <Row gutter={24}>
          <Col xs={24} lg={18}>
            <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Space>
                <Button onClick={() => setSelectedDate(selectedDate.subtract(1, viewMode === 'month' ? 'month' : 'week'))}>
                  ←
                </Button>
                <Button onClick={() => setSelectedDate(dayjs())}>
                  Hoy
                </Button>
                <Button onClick={() => setSelectedDate(selectedDate.add(1, viewMode === 'month' ? 'month' : 'week'))}>
                  →
                </Button>
                <Title level={5} style={{ margin: 0, color: '#6b7280' }}>
                  {viewMode === 'month' 
                    ? selectedDate.format('MMMM YYYY')
                    : `Semana del ${selectedDate.startOf('week').format('DD/MM')}`
                  }
                </Title>
              </Space>
            </div>

            {viewMode === 'month' ? renderMonthView() : renderWeekView()}
          </Col>

          <Col xs={24} lg={6}>
            <Card
              style={{
                borderRadius: '16px',
                border: '1px solid #e5e7eb',
                marginBottom: '24px'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <Text strong style={{ fontSize: '14px', color: '#111827' }}>
                  Próximos eventos
                </Text>
                <MailOutlined style={{ color: '#9ca3af' }} />
              </div>
              
              {upcomingEvents.length === 0 ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No hay eventos próximos"
                  style={{ marginTop: '20px' }}
                />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {upcomingEvents.map(event => (
                    <div
                      key={event.id}
                      style={{
                        padding: '12px',
                        background: '#f9fafb',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        borderLeft: `3px solid ${getEventColor(event.title)}`
                      }}
                      onClick={() => handleEditEvent(event)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '4px' }}>
                        <Text strong style={{ fontSize: '13px', color: '#111827' }}>
                          {event.title}
                        </Text>
                        <Popconfirm
                          title="¿Eliminar evento?"
                          description="Esta acción no se puede deshacer"
                          onConfirm={() => handleDeleteEvent(event.id)}
                          okText="Sí"
                          cancelText="No"
                        >
                          <DeleteOutlined 
                            style={{ fontSize: '12px', color: '#9ca3af', cursor: 'pointer' }} 
                            onClick={(e) => e.stopPropagation()}
                          />
                        </Popconfirm>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                        <ClockCircleOutlined style={{ fontSize: '10px', color: '#9ca3af' }} />
                        <Text style={{ fontSize: '11px', color: '#6b7280' }}>
                          {dayjs(event.date).format('dddd, D MMMM - HH:mm')}
                        </Text>
                      </div>
                      {event.emailSent && (
                        <Tag icon={<CheckCircleOutlined />} color="success" style={{ fontSize: '10px', marginTop: '4px' }}>
                          Recordatorio enviado
                        </Tag>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card
              style={{
                borderRadius: '16px',
                border: '1px solid #e5e7eb',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
              }}
              styles={{ body: { padding: '20px' } }}
            >
              <Text style={{ color: 'white', fontSize: '12px', display: 'block', marginBottom: '8px' }}>
                📧 Recordatorios automáticos
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '11px' }}>
                Recibirás un correo 24 horas antes de cada evento programado
              </Text>
            </Card>
          </Col>
        </Row>
      </Content>

      {/* Modal con selector de hora tipo reloj */}
      <Modal
        title={editingEvent ? 'Editar evento' : 'Crear evento'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingEvent(null);
          form.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveEvent}
        >
          <Form.Item
            name="title"
            label="Título"
            rules={[{ required: true, message: 'Ingresa un título' }]}
          >
            <Input placeholder="Ej: Cita médica, Reunión, etc." />
          </Form.Item>

          <Form.Item
            name="description"
            label="Descripción"
          >
            <TextArea rows={3} placeholder="Detalles adicionales" />
          </Form.Item>

          <Form.Item
            name="date"
            label="Fecha"
            rules={[{ required: true, message: 'Selecciona la fecha' }]}
          >
            <DatePicker
              format="DD/MM/YYYY"
              locale={locale}
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            name="time"
            label="Hora"
            rules={[{ required: true, message: 'Selecciona la hora' }]}
          >
            <TimePicker
              format="HH:mm"
              minuteStep={15}
              style={{ width: '100%' }}
              placeholder="Selecciona la hora"
              showNow={false}
            />
          </Form.Item>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingEvent(null);
                form.resetFields();
              }}>
                Cancelar
              </Button>
              <Button 
                danger 
                icon={<DeleteOutlined />}
                onClick={() => {
                  if (editingEvent) {
                    handleDeleteEvent(editingEvent.id);
                    setModalVisible(false);
                  }
                }}
                style={{ display: editingEvent ? 'inline-flex' : 'none' }}
              >
                Eliminar
              </Button>
              <Button type="primary" htmlType="submit" style={{ background: '#111827', borderColor: '#111827' }}>
                {editingEvent ? 'Actualizar' : 'Crear'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <style jsx>{`
        :global(.delete-icon) {
          opacity: 0;
        }
        :global(div:hover .delete-icon) {
          opacity: 1;
        }
      `}</style>
    </Layout>
  );
}