import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Button, message, Space, Select, Form, Input } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import axios from 'axios';
import authService from '../../services/auth.service';
import moment from 'moment';

const { Option } = Select;
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5003/api';

const SupportTicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchTicketDetails();
  }, [id]);

  const fetchTicketDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_URL}/tickets/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setTicket(data);
      form.setFieldsValue({
        status: data.status,
        comment: ''
      });
    } catch (error) {
      if (error.response?.status === 401) {
        message.error('Session expirée. Veuillez vous reconnecter.');
        authService.logout();
        navigate('/login');
      } else {
        message.error('Erreur lors du chargement des détails du ticket');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await axios.patch(`${API_URL}/tickets/${id}/status`, 
        { status: newStatus },
        { headers: authService.getAuthHeader() }
      );
      message.success('Statut mis à jour');
      fetchTicketDetails();
    } catch (error) {
      if (error.response?.status === 401) {
        message.error('Session expirée. Veuillez vous reconnecter.');
        authService.logout();
        navigate('/login');
      } else {
        message.error('Échec de la mise à jour du statut');
      }
    }
  };

  const handleAddComment = async (values) => {
    try {
      await axios.post(`${API_URL}/tickets/${id}/comments`, 
        { content: values.comment },
        { headers: authService.getAuthHeader() }
      );
      message.success('Commentaire ajouté');
      form.setFieldsValue({ comment: '' });
      fetchTicketDetails();
    } catch (error) {
      if (error.response?.status === 401) {
        message.error('Session expirée. Veuillez vous reconnecter.');
        authService.logout();
        navigate('/login');
      } else {
        message.error('Erreur lors de l\'ajout du commentaire');
      }
    }
  };

  if (loading) {
    return <div>Chargement...</div>;
  }

  if (!ticket) {
    return <div>Ticket non trouvé</div>;
  }

  return (
    <div className="support-ticket-details">
      <div className="ticket-header">
        <h2>Ticket #{ticket.id} - {ticket.titre}</h2>
        <div className="ticket-meta">
          <span className={`status ${ticket.statut}`}>{ticket.statut}</span>
          <span className="priority">{ticket.priorite}</span>
        </div>
      </div>

      <Button 
        icon={<ArrowLeftOutlined />} 
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16 }}
      >
        Retour
      </Button>

      <Card title={`Ticket #${ticket.id} - ${ticket.title}`}>
        <Descriptions bordered>
          <Descriptions.Item label="Statut">
            {ticket.status ? ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1) : 'Inconnu'}
          </Descriptions.Item>
          <Descriptions.Item label="Priorité">{ticket.priority}</Descriptions.Item>
          <Descriptions.Item label="Créé par">{ticket.created_by}</Descriptions.Item>
          <Descriptions.Item label="Créé le">
            {moment(ticket.created_at).format('DD/MM/YYYY HH:mm')}
          </Descriptions.Item>
          <Descriptions.Item label="Mis à jour le">
            {moment(ticket.updated_at).format('DD/MM/YYYY HH:mm')}
          </Descriptions.Item>
        </Descriptions>

        <Card title="Description" style={{ marginTop: 16 }}>
          <p>{ticket.description}</p>
        </Card>

        <Card title="Commentaires" style={{ marginTop: 16 }}>
          {ticket.comments?.map((comment, index) => (
            <div key={index} style={{ marginBottom: 16, padding: 8, border: '1px solid #f0f0f0' }}>
              <p><strong>{comment.author}</strong> - {moment(comment.created_at).format('DD/MM/YYYY HH:mm')}</p>
              <p>{comment.content}</p>
            </div>
          ))}

          <Form form={form} onFinish={handleAddComment}>
            <Form.Item name="comment" rules={[{ required: true, message: 'Veuillez entrer un commentaire' }]}>
              <Input.TextArea rows={4} placeholder="Ajouter un commentaire..." />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                Ajouter un commentaire
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Card>
    </div>
  );
};

export default SupportTicketDetails; 