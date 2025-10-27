import React from 'react';
import { Layout, Menu } from 'antd';
import {
  HomeOutlined,
  FileTextOutlined,
  UserOutlined,
  LogoutOutlined
} from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../../styles/Layout.css';

const { Header, Content } = Layout;

const MainLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <Layout className="app-layout">
      <div className="main-content">
        <Header style={{ background: '#fff', padding: 0, position: 'sticky', top: 0, zIndex: 1, width: '100%' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px' }}>
            <Menu
              mode="horizontal"
              selectedKeys={[location.pathname]}
              style={{ border: 'none' }}
            >
              <Menu.Item key="/" icon={<HomeOutlined />}>
                <Link to="/">Accueil</Link>
              </Menu.Item>
              {user && (
                <Menu.Item key="/tickets" icon={<FileTextOutlined />}>
                  <Link to="/tickets">Mes Tickets</Link>
                </Menu.Item>
              )}
              {!user ? (
                <>
                  <Menu.Item key="/login" style={{ marginLeft: 'auto' }}>
                    <Link to="/login">Connexion</Link>
                  </Menu.Item>
                  <Menu.Item key="/register">
                    <Link to="/register">Inscription</Link>
                  </Menu.Item>
                </>
              ) : (
                <>
                  <Menu.Item 
                    key="user" 
                    icon={<UserOutlined />} 
                    style={{ marginLeft: 'auto' }}
                  >
                    {user.name}
                  </Menu.Item>
                  <Menu.Item 
                    key="logout" 
                    icon={<LogoutOutlined />}
                    onClick={handleLogout}
                  >
                    Déconnexion
                  </Menu.Item>
                </>
              )}
            </Menu>
          </div>
        </Header>
        <Content className="content-wrapper">
          <div style={{
            background: '#fff',
            padding: 24,
            borderRadius: 8,
            minHeight: 'calc(100vh - 140px)'
          }}>
            {children}
          </div>
        </Content>
      </div>
    </Layout>
  );
};

export default MainLayout;
