import React, { useState, useEffect } from 'react';
import { List, Badge, Card, Typography, Tag, Space, Button } from 'antd';
import {
  BellOutlined,
  CheckOutlined,
  CloseOutlined
} from '@ant-design/icons';

const { Text } = Typography;

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  // Simuler le chargement des notifications
  useEffect(() => {
    // Dans un cas réel, ceci serait un appel API
    const mockNotifications = [
      {
        id: 1,
        type: 'new_ticket',
        message: 'Nouveau ticket créé par Marie Lambert',
        ticketId: 'TK-001',
        timestamp: '2024-03-20 14:30',
        read: false,
        priority: 'high'
      },
      {
        id: 2,
        type: 'user_registration',
        message: 'Nouvel utilisateur inscrit : Jean Dupont',
        timestamp: '2024-03-20 13:15',
        read: false
      },
      {
        id: 3,
        type: 'ticket_update',
        message: 'Ticket TK-002 mis à jour par le support',
        ticketId: 'TK-002',
        timestamp: '2024-03-20 12:45',
        read: true,
        priority: 'medium'
      }
    ];

    setNotifications(mockNotifications);
    setUnreadCount(mockNotifications.filter(n => !n.read).length);
    setLoading(false);
  }, []);

  const handleMarkAsRead = (notificationId) => {
    setNotifications(notifications.map(notif => 
      notif.id === notificationId ? { ...notif, read: true } : notif
    ));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map(notif => ({ ...notif, read: true })));
    setUnreadCount(0);
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'new_ticket':
        return <BellOutlined style={{ color: '#1890ff' }} />;
      case 'user_registration':
        return <BellOutlined style={{ color: '#52c41a' }} />;
      case 'ticket_update':
        return <BellOutlined style={{ color: '#faad14' }} />;
      default:
        return <BellOutlined />;
    }
  };

  const getPriorityTag = (priority) => {
    if (!priority) return null;
    
    const colors = {
      high: 'red',
      medium: 'orange',
      low: 'green'
    };

    return (
      <Tag color={colors[priority]}>
        {priority.toUpperCase()}
      </Tag>
    );
  };

  return (
    <Card
      title={
        <Space>
          Notifications
          {unreadCount > 0 && (
            <Badge count={unreadCount} style={{ backgroundColor: '#1890ff' }} />
          )}
        </Space>
      }
      extra={
        unreadCount > 0 && (
          <Button type="link" onClick={handleMarkAllAsRead}>
            Tout marquer comme lu
          </Button>
        )
      }
    >
      <List
        loading={loading}
        dataSource={notifications}
        renderItem={item => (
          <List.Item
            actions={[
              item.read ? (
                <CheckOutlined style={{ color: '#52c41a' }} />
              ) : (
                <Button
                  type="link"
                  icon={<CheckOutlined />}
                  onClick={() => handleMarkAsRead(item.id)}
                >
                  Marquer comme lu
                </Button>
              )
            ]}
            style={{
              backgroundColor: item.read ? 'transparent' : '#f0f5ff',
              padding: '12px',
              marginBottom: '8px',
              borderRadius: '4px'
            }}
          >
            <List.Item.Meta
              avatar={getNotificationIcon(item.type)}
              title={
                <Space>
                  {item.message}
                  {getPriorityTag(item.priority)}
                </Space>
              }
              description={
                <Text type="secondary">
                  {item.timestamp}
                </Text>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );
};

export default NotificationCenter; 