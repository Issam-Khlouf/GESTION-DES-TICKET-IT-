import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Tag, Input, Button, message, List, Space } from 'antd';
import axios from 'axios';
import Comments from '../Comments/Comments';
import AttachmentManager from '../Attachments/AttachmentManager';

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  // Récupérer l'utilisateur du localStorage
  const userStr = localStorage.getItem('currentUser');
  const user = userStr ? JSON.parse(userStr) : null;

  // Rediriger vers la page de login si pas d'utilisateur
  useEffect(() => {
    if (!user) {
      message.error('Veuillez vous connecter pour voir les détails du ticket');
      navigate('/login');
      return;
    }
  }, [user, navigate]);

  useEffect(() => {
    if (user) {
      fetchTicketDetails();
    }
  }, [id, user]);

  const fetchTicketDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5003/api/tickets/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setTicket(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erreur:', error);
      message.error('Erreur lors du chargement du ticket');
      setLoading(false);
    }
  };

  const handleCommentAdded = (newComment) => {
    setTicket(prev => ({
      ...prev,
      comments: [...(prev.comments || []), newComment]
    }));
  };

  const getStatusColor = (status) => {
    const colors = {
      'ouvert': 'green',
      'en_cours': 'blue',
      'resolu': 'gray',
      'ferme': 'red'
    };
    return colors[status] || 'default';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'basse': 'green',
      'moyenne': 'orange',
      'haute': 'red'
    };
    return colors[priority] || 'default';
  };

  if (loading) return <div>Chargement...</div>;
  if (!ticket) return <div>Ticket non trouvé</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      <Card title={`Ticket #${ticket.id}`}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <h2>{ticket.title}</h2>
            <Space>
              <Tag color={getStatusColor(ticket.status)}>{ticket.status?.toUpperCase()}</Tag>
              <Tag color={getPriorityColor(ticket.priority)}>{ticket.priority?.toUpperCase()}</Tag>
            </Space>
          </div>

          <div>
            <h3>Description</h3>
            <p>{ticket.description}</p>
          </div>

          <AttachmentManager ticketId={ticket.id} canUpload={true} />

          <Comments 
            ticketId={id} 
            comments={ticket.comments} 
            onCommentAdded={handleCommentAdded}
          />
        </Space>
      </Card>
    </div>
  );
};

export default TicketDetail;
