'use client';

import { motion } from 'framer-motion';
import { Card, Typography, Row, Col } from 'antd';
import { 
  CheckCircleOutlined, 
  CalendarOutlined, 
  FireOutlined,
  ArrowRightOutlined 
} from '@ant-design/icons';
import Link from 'next/link';

const { Title, Text } = Typography;

export default function Home() {
  const modules = [
    {
      title: 'Tareas Diarias',
      icon: <CheckCircleOutlined />,
      description: 'Organiza y sigue tu progreso diario',
      href: '/tasks',
      color: '#10b981',
      lightColor: '#d1fae5',
      delay: 0.2
    },
    {
      title: 'Agenda',
      icon: <CalendarOutlined />,
      description: 'No olvides tus citas importantes',
      href: '/calendar',
      color: '#3b82f6',
      lightColor: '#dbeafe',
      delay: 0.3
    },
    {
      title: 'Rutinas',
      icon: <FireOutlined />,
      description: 'Registra tu progreso en el gym',
      href: '/workouts',
      color: '#f59e0b',
      lightColor: '#fed7aa',
      delay: 0.4
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#ffffff',
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '80px 24px',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <Title style={{
            fontSize: '64px',
            fontWeight: 700,
            color: '#111827',
            marginBottom: '16px',
            letterSpacing: '-1px'
          }}>
            Syncro
          </Title>
          <Text style={{
            fontSize: '18px',
            color: '#6b7280',
          }}>
            Organiza tu día, alcanza tus metas
          </Text>
        </div>

        {/* Tarjetas */}
        <Row gutter={[32, 32]}>
          {modules.map((module, index) => (
            <Col xs={24} md={8} key={index}>
              <Link href={module.href} style={{ textDecoration: 'none' }}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: module.delay, duration: 0.5 }}
                  whileHover={{ y: -8 }}
                >
                  <Card
                    style={{
                      borderRadius: '24px',
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                      cursor: 'pointer',
                      height: '100%'
                    }}
                    styles={{
                      body: {
                        padding: '40px 32px',
                        textAlign: 'center'
                      }
                    }}
                  >
                    <div style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '20px',
                      background: module.lightColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 24px',
                      fontSize: '28px',
                      color: module.color
                    }}>
                      {module.icon}
                    </div>
                    
                    <Title level={3} style={{ 
                      marginBottom: '12px',
                      color: '#111827',
                      fontWeight: 600,
                      fontSize: '24px'
                    }}>
                      {module.title}
                    </Title>
                    
                    <Text style={{
                      color: '#6b7280',
                      fontSize: '15px',
                      lineHeight: '1.5',
                      display: 'block',
                      marginBottom: '24px'
                    }}>
                      {module.description}
                    </Text>
                    
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      color: module.color,
                      fontWeight: 500,
                      fontSize: '14px'
                    }}>
                      <span>Explorar</span>
                      <ArrowRightOutlined style={{ fontSize: '12px' }} />
                    </div>
                  </Card>
                </motion.div>
              </Link>
            </Col>
          ))}
        </Row>

        {/* Footer */}
        <div style={{
          textAlign: 'center',
          marginTop: '80px',
          color: '#9ca3af',
          fontSize: '14px'
        }}>
          una tarea a la vez
        </div>
      </div>
    </div>
  );
}