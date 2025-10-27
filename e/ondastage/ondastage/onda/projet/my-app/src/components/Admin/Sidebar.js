import React from 'react';
import { Menu } from 'antd';
import {
  DashboardOutlined,
  TeamOutlined,
  CustomerServiceOutlined,
  ToolOutlined,
  LogoutOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login');
  };

  const menuItems = [
    {
      key: '/admin',
      icon: <DashboardOutlined />,
      label: 'Tableau de bord'
    },
    {
      key: '/admin/collaborators',
      icon: <TeamOutlined />,
      label: 'Collaborateurs'
    },
    {
      key: '/admin/support',
      icon: <CustomerServiceOutlined />,
      label: 'Équipe Support'
    },
    {
      key: '/admin/tickets',
      icon: <ToolOutlined />,
      label: 'Tickets'
    }
  ];

  return (
    <div className="admin-sidebar">
      <div className="sidebar-header">
        <h2>Admin Panel</h2>
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={({ key }) => navigate(key)}
      />
      <div className="sidebar-footer">
        <Menu
          theme="dark"
          mode="inline"
          selectable={false}
        >
          <Menu.Item
            key="logout"
            icon={<LogoutOutlined />}
            onClick={handleLogout}
          >
            Déconnexion
          </Menu.Item>
        </Menu>
      </div>
    </div>
  );
};

export default Sidebar; 