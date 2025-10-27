import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Tag,
  Timeline,
  Input,
  message,
  Space,
  List,
  Typography,
  Divider,
  Row,
  Col,
  Upload
} from 'antd';
import {
  RollbackOutlined,
  SendOutlined,
  PaperClipOutlined,
  UploadOutlined,
  UserOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import axios from 'axios';
import Comments from '../Comments/Comments';
import AttachmentManager from '../Attachments/AttachmentManager';

const { TextArea } = Input;
const { Title, Text } = Typography;

const SupportTicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [user, setUser] = useState(null);
  const mounted = useRef(true);
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [attachments, setAttachments] = useState([]);

  useEffect(() => {
    mounted.current = true;
    fetchTicketDetails();
    fetchUser();
    if (ticket && ticket.id) {
      fetchAttachments();
    }
    return () => {
      mounted.current = false;
    };
  }, [id]);

  const fetchTicketDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5003/api/tickets/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('Données du ticket reçues:', response.data);
      if (mounted.current) {
        setTicket(response.data);
        setLoading(false);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des détails du ticket:', error);
      if (mounted.current) {
        message.error('Erreur lors de la récupération des détails du ticket');
        setLoading(false);
      }
    }
  };

  const fetchUser = async () => {
    try {
      const { data } = await axios.get('http://localhost:5003/api/users/me');
      if (mounted.current) {
        setUser(data);
      }
    } catch (error) {
      if (mounted.current) {
        console.error('Erreur lors du chargement de l\'utilisateur:', error);
        message.error('Erreur lors du chargement de l\'utilisateur');
      }
    }
  };

  const fetchAttachments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5003/api/tickets/${id}/attachments`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (mounted.current) {
        setAttachments(response.data);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des pièces jointes:', error);
      if (mounted.current) {
        message.error('Erreur lors de la récupération des pièces jointes');
      }
    }
  };

  const handleCommentSubmit = async () => {
    if (!newComment.trim()) {
      message.warning('Veuillez entrer un commentaire');
      return;
    }

    try {
      if (mounted.current) {
        setLoading(true);
      }
      const response = await axios.post(`http://localhost:5003/api/tickets/${id}/comments`, {
        content: newComment,
        user_id: user.id
      });

      if (mounted.current) {
        setTicket(prev => ({
          ...prev,
          comments: [...(prev?.comments || []), response.data]
        }));
        setNewComment('');
        message.success('Commentaire ajouté avec succès');
      }
    } catch (error) {
      if (mounted.current) {
        console.error('Erreur:', error);
        message.error('Erreur lors de l\'ajout du commentaire');
      }
    } finally {
      if (mounted.current) {
        setLoading(false);
      }
    }
  };

  const handleCommentAdded = (newComment) => {
    if (mounted.current) {
      setTicket(prev => ({
        ...prev,
        comments: [...(prev?.comments || []), newComment]
      }));
    }
  };

  const getStatusColor = (status) => ({
    'ouvert': 'green',
    'en_cours': 'blue',
    'resolu': 'gray',
    'ferme': 'red'
  }[status] || 'default');

  const uploadProps = {
    beforeUpload: (file) => {
      setFileList([...fileList, file]);
      return false;
    },
    onRemove: (file) => {
      setFileList(fileList.filter(f => f.uid !== file.uid));
    },
    fileList,
  };

  const handleUpload = async () => {
    if (!user || !ticket) {
      message.error("Utilisateur ou ticket non chargé !");
      return;
    }
    const formData = new FormData();
    fileList.forEach(file => {
      formData.append('files', file);
    });
    formData.append('user_id', user.id); // ou autre selon ton auth

    setUploading(true);
    try {
      await axios.post(`http://localhost:5003/api/tickets/${id}/attachments`, formData);
      message.success('Fichiers ajoutés');
      setFileList([]);
      fetchTicketDetails();
    } catch (err) {
      message.error('Erreur lors de l\'upload');
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div>Chargement...</div>;
  if (!ticket) return <div>Ticket non trouvé</div>;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <Card
        style={{
          borderRadius: 16,
          boxShadow: '0 2px 12px rgba(24,144,255,0.07)',
          marginBottom: 24,
          background: '#fff'
        }}
        bodyStyle={{ padding: 32 }}
      >
        <Row gutter={[24, 24]}>
          <Col xs={24} md={16}>
            <Title level={3} style={{ marginBottom: 0 }}>
              {ticket.title}
            </Title>
            <Space style={{ marginTop: 8 }}>
              <Tag color={getStatusColor(ticket.status)}>{ticket.status?.toUpperCase()}</Tag>
              <Tag color="red">{ticket.priority?.toUpperCase()}</Tag>
            </Space>
            <Divider />
            <Text strong>Description :</Text>
            <p style={{ marginTop: 8 }}>{ticket.description}</p>
          </Col>
          <Col xs={24} md={8}>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <div>
                <UserOutlined style={{ color: '#1890ff', marginRight: 6 }} />
                <Text type="secondary">Créé par :</Text> {ticket.created_by}
              </div>
              <div>
                <ClockCircleOutlined style={{ color: '#faad14', marginRight: 6 }} />
                <Text type="secondary">Créé le :</Text> {ticket.created_at}
              </div>
              <div>
                <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 6 }} />
                <Text type="secondary">Mis à jour le :</Text> {ticket.updated_at}
              </div>
            </Space>
          </Col>
        </Row>
      </Card>

      <Card
        title={
          <span>
            <PaperClipOutlined style={{ color: '#1890ff', marginRight: 8 }} />
            Pièces jointes
          </span>
        }
        style={{
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          marginBottom: 24,
          background: '#fafcff'
        }}
        bodyStyle={{ padding: 24 }}
      >
        <AttachmentManager ticketId={ticket.id} canUpload={true} />
      </Card>

      <Card
        title="Commentaires"
        style={{
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          background: '#f9f9f9'
        }}
        bodyStyle={{ padding: 24 }}
      >
        <Comments ticketId={ticket.id} comments={ticket.comments} onCommentAdded={handleCommentAdded} />
      </Card>
    </div>
  );
};

export default SupportTicketDetail;
