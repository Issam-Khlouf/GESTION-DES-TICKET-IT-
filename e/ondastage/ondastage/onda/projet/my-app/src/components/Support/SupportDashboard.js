import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Space,
  Button,
  Tag,
  Select,
  Input,
  Modal,
  Form,
  message,
  Timeline,
  Upload,
  Tooltip,
  Badge
} from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  MessageOutlined,
  UploadOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined
} from '@ant-design/icons';
import axios from 'axios';

const { TextArea } = Input;
const { Option } = Select;

const SupportDashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyModalVisible, setReplyModalVisible] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    date: 'all',
    search: ''
  });

  // États possibles des tickets
  const ticketStatuses = [
    { value: 'ouvert', label: 'Ouvert', color: 'blue' },
    { value: 'en_cours', label: 'En cours', color: 'orange' },
    { value: 'resolu', label: 'Résolu', color: 'green' },
    { value: 'ferme', label: 'Fermé', color: 'red' }
  ];

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await axios.get('http://localhost:5003/api/tickets');
      setTickets(response.data);
      setLoading(false);
    } catch (error) {
      message.error('Erreur lors du chargement des tickets');
      console.error(error);
    }
  };

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      await axios.patch(`http://localhost:5003/api/tickets/${ticketId}/status`, {
        status: newStatus
      });
      
      setTickets(tickets.map(ticket =>
        ticket.id === ticketId ? { ...ticket, status: newStatus } : ticket
      ));
      
      message.success('Statut mis à jour avec succès');
    } catch (error) {
      message.error('Erreur lors de la mise à jour du statut');
      console.error(error);
    }
  };

  const handleReply = async (values) => {
    try {
      const formData = new FormData();
      formData.append('content', values.content);
      formData.append('status', values.status || selectedTicket.status);
      
      fileList.forEach((file, index) => {
        formData.append(`files[${index}]`, file);
      });

      await axios.post(
        `http://localhost:5003/api/tickets/${selectedTicket.id}/comments`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      message.success('Réponse envoyée avec succès');
      setReplyModalVisible(false);
      form.resetFields();
      setFileList([]);
      fetchTickets();
    } catch (error) {
      message.error('Erreur lors de l\'envoi de la réponse');
      console.error(error);
    }
  };

  const beforeUpload = (file) => {
    const validTypes = [
      'image/jpeg',
      'image/png',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    const isValidFormat = validTypes.includes(file.type);
    const isLt5M = file.size / 1024 / 1024 < 5;

    if (!isValidFormat) {
      message.error('Format de fichier non supporté ! Formats acceptés : Images, PDF, Word');
      return Upload.LIST_IGNORE;
    }

    if (!isLt5M) {
      message.error('Le fichier doit être inférieur à 5MB !');
      return Upload.LIST_IGNORE;
    }

    setFileList([...fileList, file]);
    return false;
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Titre',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <span>{text}</span>
          <small style={{ color: '#666' }}>{record.description.substring(0, 50)}...</small>
        </Space>
      )
    },
    {
      title: 'Priorité',
      dataIndex: 'priority',
      key: 'priority',
      render: priority => (
        <Tag color={
          priority === 'high' ? 'red' :
          priority === 'normal' ? 'orange' : 'green'
        }>
          {priority.toUpperCase()}
        </Tag>
      ),
      filters: [
        { text: 'Urgent', value: 'high' },
        { text: 'Normal', value: 'normal' },
        { text: 'Faible', value: 'low' }
      ],
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const currentStatus = ticketStatuses.find(s => s.value === status);
        return <Tag color={currentStatus?.color}>{currentStatus?.label}</Tag>;
      },
      filters: ticketStatuses.map(status => ({
        text: status.label,
        value: status.value
      })),
    },
    {
      title: 'Créé le',
      dataIndex: 'createdAt',
      key: 'createdAt',
      sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            icon={<MessageOutlined />}
            onClick={() => {
              setSelectedTicket(record);
              setReplyModalVisible(true);
            }}
          >
            Répondre
          </Button>
          <Select
            value={record.status}
            style={{ width: 120 }}
            onChange={(value) => handleStatusChange(record.id, value)}
          >
            {ticketStatuses.map(status => (
              <Option key={status.value} value={status.value}>
                <Tag color={status.color}>{status.label}</Tag>
              </Option>
            ))}
          </Select>
        </Space>
      ),
    },
  ];

  const getFilteredTickets = () => {
    return tickets.filter(ticket => {
      const matchesSearch = ticket.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                          ticket.description.toLowerCase().includes(filters.search.toLowerCase());
      const matchesStatus = filters.status === 'all' || ticket.status === filters.status;
      const matchesPriority = filters.priority === 'all' || ticket.priority === filters.priority;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  };

  return (
    <div className="support-dashboard">
      <Card>
        <Space style={{ marginBottom: 16 }} size="middle">
          <Input
            placeholder="Rechercher un ticket..."
            prefix={<SearchOutlined />}
            value={filters.search}
            onChange={e => setFilters({ ...filters, search: e.target.value })}
            style={{ width: 200 }}
          />
          <Select
            placeholder="Filtrer par statut"
            style={{ width: 150 }}
            value={filters.status}
            onChange={value => setFilters({ ...filters, status: value })}
          >
            <Option value="all">Tous les statuts</Option>
            {ticketStatuses.map(status => (
              <Option key={status.value} value={status.value}>
                {status.label}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="Filtrer par priorité"
            style={{ width: 150 }}
            value={filters.priority}
            onChange={value => setFilters({ ...filters, priority: value })}
          >
            <Option value="all">Toutes les priorités</Option>
            <Option value="high">Urgent</Option>
            <Option value="normal">Normal</Option>
            <Option value="low">Faible</Option>
          </Select>
        </Space>

        <Table
          columns={columns}
          dataSource={getFilteredTickets()}
          loading={loading}
          rowKey="id"
          expandable={{
            expandedRowRender: record => (
              <Timeline>
                {record.comments?.map((comment, index) => (
                  <Timeline.Item key={index}>
                    <Space direction="vertical">
                      <Space>
                        <strong>{comment.author}</strong>
                        <span style={{ color: '#666' }}>{comment.createdAt}</span>
                      </Space>
                      <div>{comment.content}</div>
                      {comment.files && (
                        <Space>
                          {comment.files.map((file, fileIndex) => (
                            <Tag key={fileIndex}>{file.name}</Tag>
                          ))}
                        </Space>
                      )}
                    </Space>
                  </Timeline.Item>
                ))}
              </Timeline>
            ),
          }}
        />

        <Modal
          title="Répondre au ticket"
          visible={replyModalVisible}
          onCancel={() => {
            setReplyModalVisible(false);
            form.resetFields();
            setFileList([]);
          }}
          footer={null}
          width={700}
        >
          <Form
            form={form}
            onFinish={handleReply}
            layout="vertical"
          >
            <Form.Item
              name="content"
              label="Votre réponse"
              rules={[{ required: true, message: 'Veuillez entrer une réponse' }]}
            >
              <TextArea
                rows={4}
                placeholder="Votre message..."
              />
            </Form.Item>

            <Form.Item
              name="status"
              label="Mettre à jour le statut"
            >
              <Select allowClear placeholder="Garder le statut actuel">
                {ticketStatuses.map(status => (
                  <Option key={status.value} value={status.value}>
                    <Tag color={status.color}>{status.label}</Tag>
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item label="Pièces jointes">
              <Upload
                beforeUpload={beforeUpload}
                fileList={fileList}
                onRemove={file => {
                  const newFileList = fileList.filter(item => item.uid !== file.uid);
                  setFileList(newFileList);
                }}
                multiple
              >
                <Button icon={<UploadOutlined />}>
                  Ajouter des fichiers
                </Button>
                <div style={{ marginTop: 8, color: '#666' }}>
                  Formats acceptés : Images (JPG, PNG), PDF, Word. Taille max : 5MB
                </div>
              </Upload>
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" block>
                Envoyer la réponse
              </Button>
            </Form.Item>
          </Form>
        </Modal>
      </Card>
    </div>
  );
};

export default SupportDashboard; 