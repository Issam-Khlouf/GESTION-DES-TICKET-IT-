import React from 'react';
import { Layout, Button, Space, Avatar, Typography, Badge } from 'antd';
import { Routes, Route, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { LogoutOutlined, BellOutlined, UserOutlined } from '@ant-design/icons';
import TicketList from '../Tickets/TicketList';
import TicketDetail from '../Tickets/TicketDetail';
import CreateTicket from '../Tickets/CreateTicket';
import NotificationBell from '../Notifications/NotificationBell';
import './CollaboratorLayout.css';

const { Header, Content } = Layout;
const { Text } = Typography;

const CollaboratorLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isCreateTicketPage = location.pathname.endsWith('/create');

  // Récupérer l'utilisateur connecté
  const userStr = localStorage.getItem('currentUser');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    // Supprimer les données de session
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    // Rediriger vers la page de connexion
    navigate('/login');
  };

  return (
    <Layout className="collaborator-layout">
      {!isCreateTicketPage && (
        <Header
          style={{
            background: '#fff',
            boxShadow: '0 2px 8px rgba(24,144,255,0.07)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 32px',
            height: 64,
            position: 'sticky',
            top: 0,
            zIndex: 100
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <img src="/logo.png" alt="Logo" style={{ height: 36, marginRight: 12 }} />
            <Text strong style={{ fontSize: 20, color: '#1890ff', letterSpacing: 1 }}>
              Espace Collaborateur
            </Text>
          </div>
          <Space size="large">
            {user && <NotificationBell />}
            {user && (
              <Space size="small" style={{
                background: '#f5f7fa',
                borderRadius: 24,
                padding: '4px 16px'
              }}>
                <Avatar
                  style={{ backgroundColor: '#1890ff', marginRight: 8 }}
                  icon={<UserOutlined />}
                >
                  {user.firstName?.charAt(0).toUpperCase()}
                  {user.lastName?.charAt(0).toUpperCase()}
                </Avatar>
                <div style={{ lineHeight: 1.1 }}>
                  <Text strong style={{ color: '#222' }}>
                    {user.firstName} {user.lastName}
                  </Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {user.email}
                  </Text>
                </div>
              </Space>
            )}
            <Button
              type="primary"
              danger
              icon={<LogoutOutlined />}
              style={{
                borderRadius: 20,
                fontWeight: 500,
                boxShadow: '0 2px 8px rgba(255,77,79,0.08)'
              }}
              onClick={handleLogout}
            >
              Déconnexion
            </Button>
          </Space>
        </Header>
      )}
      <Content className={`collaborator-content ${isCreateTicketPage ? 'no-header' : ''}`}>
        <Routes>
          <Route path="/" element={<Navigate to="tickets" replace />} />
          <Route path="tickets" element={<TicketList />} />
          <Route path="tickets/create" element={<CreateTicket />} />
          <Route path="tickets/:id" element={<TicketDetail />} />
        </Routes>
      </Content>
    </Layout>
  );
};

export default CollaboratorLayout; 