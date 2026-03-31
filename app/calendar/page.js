// syncro/app/calendar/page.js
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
  Empty
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  ClockCircleOutlined,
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
  const [hoveredEvent, setHoveredEvent] = useState(null);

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
      let eventDateTime;
      if (values.time) {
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
        message.success('📅 Evento actualizado');
      } else {
        response = await fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(eventData)
        });
        message.success('✨ Evento creado');
      }

      if (response.ok) {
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
        message.success('🗑️ Evento eliminado');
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
      time: eventDate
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
        time: dayjs().hour(9).minute(0)
      });
    }
    setModalVisible(true);
  };

  const getEventsForDate = (date) => {
    return events.filter(event => 
      dayjs(event.date).format('YYYY-MM-DD') === date.format('YYYY-MM-DD')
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
      <div style={{ background: '#ffffff', borderRadius: '24px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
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
              <motion.div
                key={index}
                whileHover={{ backgroundColor: '#f9fafb' }}
                transition={{ duration: 0.2 }}
                style={{
                  minHeight: '120px',
                  borderRight: index % 7 !== 6 ? '1px solid #e5e7eb' : 'none',
                  borderBottom: '1px solid #e5e7eb',
                  padding: '8px',
                  background: isCurrentMonth ? '#ffffff' : '#f9fafb',
                  cursor: 'pointer',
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
                  <AnimatePresence>
                    {dayEvents.slice(0, 3).map(event => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ duration: 0.2 }}
                        style={{
                          background: '#f3f4f6',
                          borderRadius: '8px',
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
                        onMouseEnter={() => setHoveredEvent(event.id)}
                        onMouseLeave={() => setHoveredEvent(null)}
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
                          onConfirm={(e) => {
                            e?.stopPropagation();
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
                              opacity: hoveredEvent === event.id ? 1 : 0,
                              transition: 'opacity 0.2s'
                            }}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </Popconfirm>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {dayEvents.length > 3 && (
                    <Text style={{ fontSize: '10px', color: '#9ca3af', textAlign: 'center' }}>
                      +{dayEvents.length - 3} más
                    </Text>
                  )}
                </div>
              </motion.div>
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
      <div style={{ background: '#ffffff', borderRadius: '24px', border: '1px solid #e5e7eb', overflow: 'auto', maxHeight: '70vh' }}>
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
                <motion.div
                  key={day.format('YYYY-MM-DD')}
                  whileHover={{ backgroundColor: '#f9fafb' }}
                  style={{
                    padding: '4px',
                    borderRight: '1px solid #e5e7eb',
                    cursor: 'pointer',
                    background: day.format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD') ? '#fefce8' : 'transparent',
                    transition: 'background 0.2s'
                  }}
                  onClick={() => handleOpenCreateModal(day.hour(hour).minute(0))}
                >
                  <AnimatePresence>
                    {eventsAtHour.map(event => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        style={{
                          background: '#f3f4f6',
                          borderRadius: '8px',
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
                            e?.stopPropagation();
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
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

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
              Volver
            </Button>
          </Link>
          <Title level={4} style={{ margin: 0, color: '#111827', fontWeight: 600 }}>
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
            style={{ background: '#111827', borderColor: '#111827', borderRadius: '12px' }}
          >
            Nuevo evento
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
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
            <Title level={5} style={{ margin: 0, color: '#6b7280', fontWeight: 500 }}>
              {viewMode === 'month' 
                ? selectedDate.format('MMMM YYYY')
                : `Semana del ${selectedDate.startOf('week').format('DD/MM')}`
              }
            </Title>
          </Space>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {viewMode === 'month' ? renderMonthView() : renderWeekView()}
        </motion.div>

        {/* Próximos eventos - ahora debajo del calendario */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          style={{ marginTop: '24px' }}
        >
          <Card
            style={{
              borderRadius: '24px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
            }}
            styles={{ body: { padding: '24px' } }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <Text strong style={{ fontSize: '16px', color: '#111827' }}>
                Próximos eventos
              </Text>
              <MailOutlined style={{ color: '#9ca3af' }} />
            </div>
            
            {upcomingEvents.length === 0 ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No hay eventos próximos"
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <AnimatePresence>
                  {upcomingEvents.map(event => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      whileHover={{ x: 4 }}
                      style={{
                        padding: '16px',
                        background: '#f9fafb',
                        borderRadius: '16px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        borderLeft: `4px solid ${getEventColor(event.title)}`
                      }}
                      onClick={() => handleEditEvent(event)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                        <Text strong style={{ fontSize: '15px', color: '#111827' }}>
                          {event.title}
                        </Text>
                        <Popconfirm
                          title="¿Eliminar evento?"
                          onConfirm={() => handleDeleteEvent(event.id)}
                          okText="Sí"
                          cancelText="No"
                        >
                          <DeleteOutlined 
                            style={{ fontSize: '14px', color: '#9ca3af', cursor: 'pointer' }} 
                            onClick={(e) => e.stopPropagation()}
                          />
                        </Popconfirm>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ClockCircleOutlined style={{ fontSize: '12px', color: '#9ca3af' }} />
                        <Text style={{ fontSize: '13px', color: '#6b7280' }}>
                          {dayjs(event.date).format('dddd, D MMMM - HH:mm')}
                        </Text>
                      </div>
                      {event.emailSent && (
                        <Tag icon={<CheckCircleOutlined />} color="success" style={{ fontSize: '11px', marginTop: '8px', borderRadius: '12px' }}>
                          Recordatorio enviado
                        </Tag>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </Card>
        </motion.div>
      </Content>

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
        style={{ borderRadius: '16px' }}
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
            <Input 
              placeholder="Ej: Cita médica, Reunión, etc." 
              style={{ borderRadius: '12px' }}
              autoFocus
            />
          </Form.Item>

          <Form.Item name="description" label="Descripción">
            <TextArea 
              rows={3} 
              placeholder="Detalles adicionales" 
              style={{ borderRadius: '12px' }}
            />
          </Form.Item>

          <Form.Item
            name="date"
            label="Fecha"
            rules={[{ required: true, message: 'Selecciona la fecha' }]}
          >
            <DatePicker
              format="DD/MM/YYYY"
              locale={locale}
              style={{ width: '100%', borderRadius: '12px' }}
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
              style={{ width: '100%', borderRadius: '12px' }}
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
                style={{ display: editingEvent ? 'inline-flex' : 'none', borderRadius: '12px' }}
              >
                Eliminar
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                style={{ background: '#111827', borderColor: '#111827', borderRadius: '12px' }}
              >
                {editingEvent ? 'Actualizar' : 'Crear'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}