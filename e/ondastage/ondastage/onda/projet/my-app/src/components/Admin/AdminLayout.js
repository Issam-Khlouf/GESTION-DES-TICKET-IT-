import React, { useState } from 'react';
import { Layout, Button } from 'antd';
import { MenuOutlined } from '@ant-design/icons';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './Sidebar';
import AdminDashboard from './Dashboard/AdminDashboard';
import CollaboratorManagement from './Users/CollaboratorManagement';
import SupportManagement from './Users/SupportManagement';
import SupportTicketList from '../Support/SupportTicketList';
import SupportTicketDetail from '../Support/SupportTicketDetail';
import './AdminLayout.css';

const { Content } = Layout;

const AdminLayout = () => {
  const [sidebarVisible, setSidebarVisible] = useState(true);

  return (
    <Layout className="admin-layout">
      <Sidebar />
      <Layout className="admin-main-layout">
        <Content className="admin-content">
          <div className="content-container">
            <Routes>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="/dashboard" element={<AdminDashboard />} />
              <Route path="/collaborators" element={<CollaboratorManagement />} />
              <Route path="/support" element={<SupportManagement />} />
              <Route path="/tickets" element={<SupportTicketList isAdmin={true} />} />
              <Route path="/tickets/:id" element={<SupportTicketDetail isAdmin={true} />} />
            </Routes>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout; 