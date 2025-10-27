import React, { useEffect, useState } from 'react';
import { Table, Input, Select, DatePicker, Space, Button, message, Card, Form } from 'antd';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import axios from 'axios';

const { Option } = Select;
const { RangePicker } = DatePicker;

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5003/api';

const SupportTicketList = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    priority: 'all',
    dateRange: null
  });
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const isAdmin = currentUser?.role === 'admin';
  const [form] = Form.useForm();

  useEffect(() => {
    fetchTickets();
  }, [filters]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.status && filters.status !== 'all') params.status = filters.status;
      if (filters.priority && filters.priority !== 'all') params.priority = filters.priority;
      if (filters.dateRange) {
        params.startDate = moment(filters.dateRange[0]).format('YYYY-MM-DD');
        params.endDate = moment(filters.dateRange[1]).format('YYYY-MM-DD');
      }

      const response = await axios.get(`${API_URL}/tickets`, {
        params,
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data && Array.isArray(response.data)) {
        setTickets(response.data);
      } else {
        setTickets([]);
        console.error('Format de réponse invalide:', response.data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des tickets:', error);
      if (error.response?.status === 401) {
        message.error('Session expirée. Veuillez vous reconnecter.');
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        message.error('Erreur lors du chargement des tickets');
      }
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      setTickets(prevTickets => 
        prevTickets.map(ticket => 
          ticket.id === id ? { ...ticket, status } : ticket
        )
      );

      const response = await axios.patch(`${API_URL}/tickets/${id}/status`, 
        { status },
        { 
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data && response.data.ticket) {
        setTickets(prevTickets => 
          prevTickets.map(ticket => 
            ticket.id === id ? { ...ticket, ...response.data.ticket } : ticket
          )
        );
        message.success('Statut mis à jour');
      }
    } catch (error) {
      console.error('Erreur mise à jour statut:', error);
      if (error.response?.status === 401) {
        message.error('Session expirée. Veuillez vous reconnecter.');
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        message.error(error.response?.data?.message || "Échec de la mise à jour du statut");
        fetchTickets();
      }
    }
  };

  const handleFilterChange = (values) => {
    setFilters(prev => ({ ...prev, ...values }));
  };

  const handleSearch = (value) => {
    setFilters(prev => ({ ...prev, search: value }));
  };

  const handleReset = () => {
    setFilters({
      search: '',
      status: 'all',
      priority: 'all',
      dateRange: null
    });
    form.resetFields();
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Titre', dataIndex: 'title', key: 'title' },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: (_, record) => {
        if (!record) return null;
        return (
          <Select
            value={record.status}
            onChange={value => handleStatusChange(record.id, value)}
            style={{ width: 120 }}
          >
            <Option value="ouvert">Ouvert</Option>
            <Option value="en_cours">En cours</Option>
            <Option value="resolu">Résolu</Option>
            <Option value="ferme">Fermé</Option>
          </Select>
        );
      }
    },
    { title: 'Priorité', dataIndex: 'priority', key: 'priority' },
    { title: 'Créé par', dataIndex: 'created_by', key: 'created_by' },
    {
      title: 'Créé le',
      dataIndex: 'created_at',
      key: 'created_at',
      render: val => val ? moment(val).format('DD/MM/YYYY') : '-'
    },
    {
      title: 'Mis à jour',
      dataIndex: 'updated_at',
      key: 'updated_at',
      render: val => val ? moment(val).format('DD/MM/YYYY') : '-'
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => {
        if (!record) return null;
        return (
          <Space>
            <Button
              type="primary"
              icon={<EyeOutlined />}
              onClick={() => isAdmin ? navigate(`/admin/tickets/${record.id}`) : navigate(`/support/tickets/${record.id}`)}
            >
              Détails
            </Button>
          </Space>
        );
      }
    }
  ];

  return (
    <div className="support-ticket-list">
      <Card title="Liste des tickets de support" className="support-ticket-list-card">
        <Form
          form={form}
          layout="inline"
          onFinish={handleFilterChange}
          className="filter-form"
        >
          <Form.Item name="search">
            <Input.Search
              placeholder="Rechercher..."
              onSearch={handleSearch}
              style={{ width: 200 }}
            />
          </Form.Item>

          <Form.Item name="status">
            <Select
              placeholder="Statut"
              style={{ width: 120 }}
              onChange={value => handleFilterChange({ status: value })}
            >
              <Option value="all">Tous</Option>
              <Option value="ouvert">Ouvert</Option>
              <Option value="en_cours">En cours</Option>
              <Option value="resolu">Résolu</Option>
              <Option value="ferme">Fermé</Option>
            </Select>
          </Form.Item>

          <Form.Item name="priority">
            <Select
              placeholder="Priorité"
              style={{ width: 120 }}
              onChange={value => handleFilterChange({ priority: value })}
            >
              <Option value="all">Toutes</Option>
              <Option value="basse">Basse</Option>
              <Option value="moyenne">Moyenne</Option>
              <Option value="haute">Haute</Option>
              <Option value="critique">Critique</Option>
            </Select>
          </Form.Item>

          <Form.Item name="dateRange">
            <RangePicker
              onChange={dates => handleFilterChange({ dateRange: dates })}
              style={{ width: 240 }}
            />
          </Form.Item>

          <Form.Item>
            <Button onClick={handleReset}>Réinitialiser</Button>
          </Form.Item>
        </Form>

        <Table
          columns={columns}
          dataSource={tickets}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default SupportTicketList;
