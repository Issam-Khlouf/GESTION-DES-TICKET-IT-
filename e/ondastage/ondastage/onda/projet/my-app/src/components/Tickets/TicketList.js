import React, { useState, useEffect } from 'react';
import { Table, Tag, Button, Space, message } from 'antd';
import { Link, useNavigate } from 'react-router-dom';

const TicketList = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('currentUser'));
  console.log('User from localStorage:', user); // Debug
  const userId = user?.id;
  console.log('UserId:', userId); // Debug

  useEffect(() => {
    if (userId) {
      fetchTickets();
    } else {
      console.log('Pas d\'userId trouvé'); // Debug
      message.warning('Veuillez vous connecter pour voir vos tickets');
      // Rediriger vers la page de connexion si l'utilisateur n'est pas connecté
      navigate('/login');
    }
  }, [userId, navigate]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      console.log('Fetching tickets for userId:', userId); // Debug
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Token d\'authentification manquant');
      }

      const res = await fetch(`http://localhost:5003/api/tickets?userId=${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Response status:', res.status); // Debug
      
      if (!res.ok) {
        if (res.status === 401) {
          message.error('Session expirée. Veuillez vous reconnecter.');
          localStorage.removeItem('token');
          localStorage.removeItem('currentUser');
          navigate('/login');
          return;
        }
        throw new Error(`Erreur HTTP: ${res.status}`);
      }

      const data = await res.json();
      console.log('Données reçues brutes:', data); // Debug

      if (!Array.isArray(data)) {
        console.error('Format de données invalide:', data); // Debug
        throw new Error('Les données reçues ne sont pas un tableau');
      }

      console.log('Nombre de tickets reçus:', data.length); // Debug
      setTickets(data);
    } catch (error) {
      console.error('Erreur complète:', error);
      message.error('Erreur lors du chargement des tickets');
    } finally {
      setLoading(false);
    }
  };

  // Configuration des colonnes
  const columns = [
    {
      title: 'Titre',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => {
        console.log('Rendu titre pour:', record); // Debug
        return (
          <Link to={`/collaborator/tickets/${record.id}`}>{text || 'Sans titre'}</Link>
        );
      },
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        console.log('Statut reçu:', status); // Debug
        return (
          <Tag color={
            status === 'ouvert' ? 'orange' :
            status === 'en cours' ? 'blue' :
            status === 'résolu' ? 'green' : 'red'
          }>
            {status?.toUpperCase() || 'INCONNU'}
          </Tag>
        );
      },
    },
    {
      title: 'Priorité',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority) => {
        console.log('Priorité reçue:', priority); // Debug
        return (
          <Tag color={
            priority === 'haute' ? 'red' :
            priority === 'moyenne' ? 'orange' :
            'green'
          }>
            {priority?.toUpperCase() || 'BASSE'}
          </Tag>
        );
      },
    },
    {
      title: 'Date de création',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date) => {
        console.log('Date reçue:', date); // Debug
        return date ? new Date(date).toLocaleString() : 'N/A';
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button 
            type="primary" 
            onClick={() => navigate(`/collaborator/tickets/${record.id}`)}
          >
            Détails
          </Button>
        </Space>
      ),
    },
  ];

  console.log('État final des tickets:', tickets); // Debug

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '20px' 
      }}>
        <h2>Mes Tickets</h2>
        <Button 
          type="primary" 
          onClick={() => navigate('/collaborator/tickets/create')}
        >
          Nouveau Ticket
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={tickets}
        loading={loading}
        rowKey={(record) => record.id}
        locale={{ emptyText: 'Aucun ticket trouvé' }}
        scroll={{ x: true }}
      />
    </div>
  );
};

export default TicketList;