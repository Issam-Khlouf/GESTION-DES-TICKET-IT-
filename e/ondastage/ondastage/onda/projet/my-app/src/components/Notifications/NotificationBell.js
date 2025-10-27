import React, { useState, useEffect } from 'react';
import { Badge, Dropdown, List, Avatar, message, Empty, Spin } from 'antd';
import { BellOutlined } from '@ant-design/icons';
import axios from 'axios';
import './NotificationBell.css';

// Fonction utilitaire pour récupérer l'utilisateur et le token
function getUserAndToken() {
  let user = null;
  let token = null;
  let userId = null;
  try {
    user = JSON.parse(localStorage.getItem('user'));
    if (!user || !user.token) {
      user = JSON.parse(localStorage.getItem('currentUser'));
    }
    if (user) {
      token = user.token || user.accessToken;
      userId = user.id || user.userId || localStorage.getItem('userId');
    } else {
      token = localStorage.getItem('token');
      userId = localStorage.getItem('userId');
    }
  } catch (e) {
    token = localStorage.getItem('token');
    userId = localStorage.getItem('userId');
  }
  return { user, token, userId };
}

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [ws, setWs] = useState(null);
  const [loading, setLoading] = useState(true);

  const { token, userId } = getUserAndToken();

  useEffect(() => {
    if (!token || !userId) return;
    // Connexion WebSocket avec le token
    const wsConnection = new window.WebSocket(`ws://localhost:5003/ws?token=${token}`);

    wsConnection.onopen = () => {
      fetchNotifications(); // Charger les notifications initiales
    };

    wsConnection.onmessage = (event) => {
      try {
        console.log('Notification WebSocket reçue:', event.data);
        const data = JSON.parse(event.data);
        if (data.type === 'init') {
          setNotifications(data.notifications || []);
          setUnreadCount((data.notifications || []).filter(n => !n.is_read).length);
        } else {
          setNotifications(prev => [data, ...prev]);
          setUnreadCount(prev => prev + 1);
          const notifText = (typeof data.message === 'string' && data.message.trim()) ? data.message : (data.title || 'Nouvelle notification');
          message.info({ content: notifText, duration: 4 });
        }
      } catch (e) {
        message.error('Erreur lors de la réception d\'une notification');
      }
    };

    wsConnection.onerror = (error) => {
      message.error('Erreur de connexion aux notifications');
    };

    wsConnection.onclose = () => {
      setTimeout(() => {
        setWs(null);
      }, 5000);
    };

    setWs(wsConnection);

    return () => {
      if (wsConnection) wsConnection.close();
    };
    // eslint-disable-next-line
  }, [token, userId]);

  if (!token || !userId) {
    // Ne rien afficher si l'utilisateur ou le token est manquant
    return null;
  }

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const { token, userId } = getUserAndToken();
      if (!token || !userId) {
        setLoading(false);
        return;
      }
      const response = await axios.get(`/api/notifications/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data && Array.isArray(response.data.notifications)) {
        setNotifications(response.data.notifications);
        setUnreadCount(response.data.unreadCount ?? response.data.notifications.filter(n => !n.is_read).length);
      } else {
        setNotifications([]);
        setUnreadCount(0);
      }
    } catch (error) {
      message.error('Erreur lors du chargement des notifications');
      setNotifications([]);
      setUnreadCount(0);
    }
    setLoading(false);
  };

  const markAsRead = async (notificationId) => {
    try {
      const { token, userId } = getUserAndToken();
      await axios.put(`/api/notifications/${notificationId}/read`, { user_id: userId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(notifications.map(n => n.id === notificationId ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      message.error('Erreur lors du marquage de la notification');
    }
  };

  const markAllAsRead = async () => {
    try {
      const { token, userId } = getUserAndToken();
      await axios.put(`/api/notifications/user/${userId}/read-all`, null, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
      message.success('Toutes les notifications ont été marquées comme lues');
    } catch (error) {
      message.error('Erreur lors du marquage des notifications');
    }
  };

  const items = [
    {
      key: 'notifications',
      label: (
        loading ? <Spin style={{ margin: '24px auto', display: 'block' }} /> :
        <List
          className="notification-list"
          itemLayout="horizontal"
          dataSource={notifications}
          locale={{ emptyText: <Empty description="Aucune notification" /> }}
          renderItem={item => (
            <List.Item
              className={`notification-item ${!item.is_read ? 'unread' : ''}`}
              onClick={() => markAsRead(item.id)}
            >
              <List.Item.Meta
                avatar={<Avatar icon={<BellOutlined />} />}
                title={item.title || 'Notification'}
                description={
                  <div className="notification-message-text">
                    <p>{item.message || 'Aucun message'}</p>
                    <span className="notification-time">
                      {item.created_at ? new Date(item.created_at).toLocaleString() : ''}
                    </span>
                  </div>
                }
              />
            </List.Item>
          )}
          footer={
            notifications.length > 0 && (
              <div className="notification-footer">
                <a onClick={markAllAsRead}>Marquer tout comme lu</a>
              </div>
            )
          }
        />
      )
    }
  ];

  return (
    <Dropdown 
      menu={{ items }}
      placement="bottomRight" 
      trigger={['click']}
    >
      <Badge count={unreadCount} className="notification-badge">
        <BellOutlined className="notification-icon" />
      </Badge>
    </Dropdown>
  );
};

export default NotificationBell; 