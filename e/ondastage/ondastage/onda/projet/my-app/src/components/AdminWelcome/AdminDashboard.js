import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Tag,
  Space,
  Button,
  Badge,
  Tabs,
  notification,
  Select,
  Input,
  Timeline,
  Avatar,
  Tooltip
} from 'antd';
import {
  UserOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  BellOutlined,
  FilterOutlined,
  SearchOutlined,
  SyncOutlined
} from '@ant-design/icons';
import axios from 'axios';

const { TabPane } = Tabs;
const { Option } = Select;

const AdminDashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    search: '',
    dateRange: 'all'
  });

  // Statistiques
  const stats = {
    totalTickets: tickets.length,
    resolvedTickets: tickets.filter(t => t.status === 'resolved').length,
    pendingTickets: tickets.filter(t => t.status !== 'resolved').length,
    totalUsers: users.filter(u => u.role === 'collaborateur').length,
    totalSupport: users.filter(u => u.role === 'support').length
  };

  // Simuler le chargement des données
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Ici vous ferez vos vrais appels API
        const mockData = {
          tickets: [
            {
              id: 1,
              title: 'Problème accès VPN',
              status: 'pending',
              priority: 'high',
              createdBy: 'Jean Dupont',
              createdAt: '2024-03-20',
              department: 'DSI'
            },
            // ... autres tickets
          ],
          users: [
            {
              id: 1,
              name: 'Jean Dupont',
              role: 'collaborateur',
              department: 'DSI',
              ticketsCreated: 5,
              lastActive: '2024-03-20'
            },
            // ... autres utilisateurs
          ],
          activities: [
            {
              id: 1,
              type: 'ticket_created',
              user: 'Jean Dupont',
              description: 'a créé un nouveau ticket',
              timestamp: '2024-03-20 14:30'
            },
            // ... autres activités
          ]
        };

        setTickets(mockData.tickets);
        setUsers(mockData.users);
        setActivities(mockData.activities);
        setLoading(false);
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Configuration des notifications
  useEffect(() => {
    // Simuler la réception de nouvelles notifications
    const handleNewTicket = (ticket) => {
      notification.info({
        message: 'Nouveau ticket créé',
        description: `${ticket.createdBy} a créé un nouveau ticket : ${ticket.title}`,
        icon: <BellOutlined style={{ color: '#1890ff' }} />
      });
    };

    // Ici vous mettrez en place votre système de notifications en temps réel
    // (WebSocket, Server-Sent Events, etc.)
  }, []);

  // Colonnes pour la table des tickets
  const ticketColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Titre',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'resolved' ? 'green' : 'volcano'}>
          {status === 'resolved' ? 'Traité' : 'Non traité'}
        </Tag>
      ),
    },
    {
      title: 'Priorité',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority) => (
        <Tag color={priority === 'high' ? 'red' : priority === 'medium' ? 'orange' : 'green'}>
          {priority.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Créé par',
      dataIndex: 'createdBy',
      key: 'createdBy',
    },
    {
      title: 'Département',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
    }
  ];

  // Colonnes pour la table des utilisateurs
  const userColumns = [
    {
      title: 'Nom',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Rôle',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={role === 'support' ? 'blue' : 'green'}>
          {role.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Département',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: 'Tickets créés',
      dataIndex: 'ticketsCreated',
      key: 'ticketsCreated',
    },
    {
      title: 'Dernière activité',
      dataIndex: 'lastActive',
      key: 'lastActive',
    }
  ];

  return (
    <div className="admin-dashboard">
      {/* Statistiques */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Tickets"
              value={stats.totalTickets}
              prefix={<BellOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Tickets Traités"
              value={stats.resolvedTickets}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Tickets en Attente"
              value={stats.pendingTickets}
              prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Utilisateurs Actifs"
              value={stats.totalUsers}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Contenu principal */}
      <Tabs defaultActiveKey="tickets">
        <TabPane 
          tab={
            <span>
              <BellOutlined />
              Tickets
            </span>
          } 
          key="tickets"
        >
          <Card>
            <Space style={{ marginBottom: 16 }}>
              <Input
                placeholder="Rechercher..."
                prefix={<SearchOutlined />}
                onChange={e => setFilters({ ...filters, search: e.target.value })}
                style={{ width: 200 }}
              />
              <Select
                defaultValue="all"
                style={{ width: 120 }}
                onChange={value => setFilters({ ...filters, status: value })}
              >
                <Option value="all">Tous</Option>
                <Option value="resolved">Traités</Option>
                <Option value="pending">Non traités</Option>
              </Select>
            </Space>
            <Table
              columns={ticketColumns}
              dataSource={tickets}
              loading={loading}
              rowKey="id"
            />
          </Card>
        </TabPane>

        <TabPane 
          tab={
            <span>
              <TeamOutlined />
              Utilisateurs
            </span>
          } 
          key="users"
        >
          <Card>
            <Table
              columns={userColumns}
              dataSource={users}
              loading={loading}
              rowKey="id"
            />
          </Card>
        </TabPane>

        <TabPane 
          tab={
            <span>
              <SyncOutlined />
              Activités
            </span>
          } 
          key="activities"
        >
          <Card>
            <Timeline mode="left">
              {activities.map(activity => (
                <Timeline.Item 
                  key={activity.id}
                  dot={
                    <Avatar size="small" style={{ backgroundColor: '#1890ff' }}>
                      {activity.user.charAt(0)}
                    </Avatar>
                  }
                >
                  <Space>
                    <strong>{activity.user}</strong>
                    <span>{activity.description}</span>
                    <span style={{ color: '#999' }}>{activity.timestamp}</span>
                  </Space>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
