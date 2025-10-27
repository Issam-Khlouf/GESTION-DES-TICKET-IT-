import { notification } from 'antd';
import {
  BellOutlined,
  CheckCircleOutlined,
  MessageOutlined,
  WarningOutlined,
  UserAddOutlined,
  UserDeleteOutlined,
  EditOutlined
} from '@ant-design/icons';

export class NotificationService {
  constructor() {
    this.socket = null;
    this.connected = false;
  }

  connect() {
    const token = localStorage.getItem('token');
    if (!token) {
      console.error('Token d\'authentification manquant');
      return;
    }

    // Initialisation de la connexion WebSocket avec le token
    this.socket = new WebSocket(`ws://localhost:5003/ws?token=${token}`);

    this.socket.onopen = () => {
      this.connected = true;
      console.log('WebSocket connecté');
    };

    this.socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.handleNotification(data);
    };

    this.socket.onclose = () => {
      this.connected = false;
      console.log('WebSocket déconnecté');
      // Tentative de reconnexion après 5 secondes
      setTimeout(() => this.connect(), 5000);
    };

    this.socket.onerror = (error) => {
      console.error('Erreur WebSocket:', error);
      this.connected = false;
    };
  }

  handleNotification(data) {
    const notificationConfig = {
      message: data.title,
      description: data.message,
      duration: 4.5,
      placement: 'topRight',
    };

    switch (data.type) {
      case 'ticket_created':
        notification.info({
          ...notificationConfig,
          icon: <BellOutlined style={{ color: '#1890ff' }} />,
        });
        break;

      case 'ticket_updated':
        notification.info({
          ...notificationConfig,
          icon: <MessageOutlined style={{ color: '#1890ff' }} />,
        });
        break;

      case 'ticket_resolved':
        notification.success({
          ...notificationConfig,
          icon: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
        });
        break;

      case 'ticket_urgent':
        notification.warning({
          ...notificationConfig,
          icon: <WarningOutlined style={{ color: '#faad14' }} />,
        });
        break;

      case 'user_added':
        notification.success({
          ...notificationConfig,
          icon: <UserAddOutlined style={{ color: '#52c41a' }} />,
        });
        break;

      case 'user_deleted':
        notification.warning({
          ...notificationConfig,
          icon: <UserDeleteOutlined style={{ color: '#faad14' }} />,
        });
        break;

      case 'user_updated':
        notification.info({
          ...notificationConfig,
          icon: <EditOutlined style={{ color: '#1890ff' }} />,
        });
        break;

      case 'comment_added':
        notification.info({
          ...notificationConfig,
          icon: <MessageOutlined style={{ color: '#1890ff' }} />,
        });
        break;

      case 'status_changed':
        notification.info({
          ...notificationConfig,
          icon: <CheckCircleOutlined style={{ color: '#1890ff' }} />,
        });
        break;

      default:
        notification.info(notificationConfig);
    }
  }

  subscribeToTicket(ticketId) {
    if (this.connected && this.socket) {
      this.socket.send(JSON.stringify({
        action: 'subscribe',
        ticketId: ticketId
      }));
    }
  }

  unsubscribeFromTicket(ticketId) {
    if (this.connected && this.socket) {
      this.socket.send(JSON.stringify({
        action: 'unsubscribe',
        ticketId: ticketId
      }));
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
    }
  }
}

// Créer une instance unique du service
const notificationService = new NotificationService();

// Exporter l'instance unique
export default notificationService; 