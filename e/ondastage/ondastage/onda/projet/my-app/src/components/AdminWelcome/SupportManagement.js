import React, { useState, useEffect } from 'react';
import { 
  Table, Button, Modal, Form, Input, Select, 
  Tag, Space, Card, Popconfirm, message, 
  Divider, Badge, Avatar, Tabs, Timeline,
  Upload
} from 'antd';
import { Row, Col } from 'antd';
import { 
  SearchOutlined, PlusOutlined, EditOutlined, 
  DeleteOutlined, CheckOutlined, CloseOutlined,
  MessageOutlined, UserOutlined, UploadOutlined,
  SyncOutlined, StopOutlined
} from '@ant-design/icons';
import axios from 'axios';
import authService from '../../services/auth.service';

const { TabPane } = Tabs;
const { TextArea } = Input;
const { Option } = Select;

const SupportManagement = () => {
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [replyModalVisible, setReplyModalVisible] = useState(false);
  const [currentTicket, setCurrentTicket] = useState(null);
  const [activeTab, setActiveTab] = useState('open');
  const [loading, setLoading] = useState(true);
  const [form] = Form.useForm();
  const [replyForm] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [editingSupport, setEditingSupport] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  // États possibles des tickets
  const ticketStatuses = [
    { value: 'ouvert', label: 'Ouvert', color: 'blue' },
    { value: 'en_cours', label: 'En cours', color: 'orange' },
    { value: 'resolu', label: 'Résolu', color: 'green' },
    { value: 'ferme', label: 'Fermé', color: 'red' }
  ];

  const fetchSupports = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}/support`, {
        headers: {
          ...authService.getAuthHeader()
        }
      });
      
      if (response.data) {
        setTickets(response.data);
      }
    } catch (error) {
      message.error('Erreur lors du chargement des supports');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSupports();
  }, []);

  // Gestion des fichiers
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

  const handleRemoveFile = (file) => {
    const newFileList = fileList.filter(item => item.uid !== file.uid);
    setFileList(newFileList);
  };

  // Gérer la réponse à un ticket
  const handleReply = async (values) => {
    try {
      const formData = new FormData();
      formData.append('content', values.content);
      fileList.forEach((file, index) => {
        formData.append(`files[${index}]`, file);
      });

      // Simuler l'envoi à l'API
      const newReply = {
        author: 'Support',
        content: values.content,
        date: new Date().toLocaleString(),
        files: fileList.map(file => ({
          name: file.name,
          type: file.type,
          size: file.size
        }))
      };

      setTickets(tickets.map(ticket => {
        if (ticket.id === currentTicket.id) {
          return {
            ...ticket,
            comments: [...ticket.comments, newReply],
            status: values.updateStatus || ticket.status
          };
        }
        return ticket;
      }));

      message.success('Réponse envoyée avec succès');
      setReplyModalVisible(false);
      replyForm.resetFields();
      setFileList([]);
    } catch (error) {
      message.error('Erreur lors de l\'envoi de la réponse');
      console.error(error);
    }
  };

  // Filtres
  const [filters, setFilters] = useState({
    search: '',
    priority: null,
    assignee: null
  });

  // Filtrage des tickets
  useEffect(() => {
    let result = tickets.filter(ticket => ticket.status === activeTab);
    
    if (filters.search) {
      result = result.filter(ticket => 
        ticket.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        ticket.description.toLowerCase().includes(filters.search.toLowerCase())
      );
    }
    
    if (filters.priority) {
      result = result.filter(ticket => ticket.priority === filters.priority);
    }
    
    if (filters.assignee) {
      result = result.filter(ticket => ticket.assignee === filters.assignee);
    }
    
    setFilteredTickets(result);
  }, [tickets, activeTab, filters]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}/tickets/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authService.getAuthHeader()
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la mise à jour du statut');
      }

      const data = await response.json();
    setTickets(tickets.map(ticket => 
        ticket.id === id ? { ...ticket, ...data.ticket } : ticket
      ));
      
      const statusLabel = ticketStatuses.find(s => s.value === newStatus)?.label || newStatus;
      message.success(`Ticket marqué comme ${statusLabel}`);
    } catch (error) {
      if (error.message === 'Token d\'authentification invalide') {
        message.error('Session expirée. Veuillez vous reconnecter.');
        authService.logout();
        // Rediriger vers la page de connexion
        window.location.href = '/login';
      } else {
        message.error(error.message || 'Erreur lors de la mise à jour du statut');
      }
      console.error('Erreur:', error);
    }
  };

  const showModal = (support = null) => {
    if (support) {
      form.setFieldsValue({
        firstName: support.firstName,
        lastName: support.lastName,
        email: support.email,
        password: support.password,
        department: 'DSI', // Forcer le département DSI
        role: 'DSI' // Forcer le rôle DSI
      });
      setEditingSupport(support);
    } else {
      form.resetFields();
      form.setFieldsValue({
        department: 'DSI',
        role: 'DSI'
      });
      setEditingSupport(null);
    }
    setIsModalVisible(true);
  };

  const handleSubmit = async (values) => {
    try {
      // Ajouter le rôle DSI par défaut
      const supportData = {
        ...values,
        role: 'DSI',
        department: 'DSI'
      };

      if (editingSupport) {
        // Modification d'un support existant
        await axios.put(`${process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}/support/${editingSupport.id}`, supportData, {
          headers: {
            ...authService.getAuthHeader()
          }
        });
        message.success('Support modifié avec succès');
      } else {
        // Ajout d'un nouveau support
        await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}/support`, supportData, {
          headers: {
            ...authService.getAuthHeader()
          }
        });
        message.success('Support ajouté avec succès');
      }

      setIsModalVisible(false);
      form.resetFields();
      fetchSupports(); // Recharger la liste des supports
    } catch (error) {
      message.error('Erreur lors de l\'opération');
      console.error(error);
    }
  };

  const priorityOptions = [
    { value: 'low', label: 'Basse', color: 'green' },
    { value: 'medium', label: 'Moyenne', color: 'orange' },
    { value: 'high', label: 'Haute', color: 'red' },
  ];

  const categoryOptions = [
    'infrastructure', 'logiciel', 'matériel', 'compte', 'autre'
  ];

  const assigneeOptions = [
    'Marie Lambert', 'Jean Dupont', 'Pierre Tremblay', 'Non attribué'
  ];

  const columns = [
    {
      title: 'Ticket',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <div>
          <strong>{text}</strong>
          <div style={{ color: '#666', fontSize: 12 }}>
            {record.description.substring(0, 50)}...
          </div>
        </div>
      ),
    },
    {
      title: 'Priorité',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority) => {
        const prio = priorityOptions.find(p => p.value === priority);
        return <Tag color={prio.color}>{prio.label}</Tag>;
      },
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'open' ? 'red' : status === 'in_progress' ? 'orange' : 'green'}>
          {status === 'open' ? 'Ouvert' : status === 'in_progress' ? 'En cours' : 'Résolu'}
        </Tag>
      ),
    },
    {
      title: 'Assigné à',
      dataIndex: 'assignee',
      key: 'assignee',
      render: (assignee) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar size="small" src="/avatar.png" style={{ marginRight: 8 }} />
          {assignee || 'Non attribué'}
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button
            icon={<MessageOutlined />}
            onClick={() => {
              setCurrentTicket(record);
              setReplyModalVisible(true);
            }}
            type="primary"
          >
            Répondre
          </Button>
          <Select
            value={record.status}
            style={{ width: 140 }}
            onChange={(newStatus) => handleStatusChange(record.id, newStatus)}
          >
            {ticketStatuses.map(status => (
              <Option key={status.value} value={status.value}>
                <Tag color={status.color}>{status.label}</Tag>
              </Option>
            ))}
          </Select>
          <Button
            icon={<EditOutlined />}
            onClick={() => {
              setCurrentTicket(record);
              form.setFieldsValue(record);
              showModal(record);
            }}
          />
          <Popconfirm
            title="Supprimer ce ticket ?"
            onConfirm={() => {
              setTickets(tickets.filter(t => t.id !== record.id));
              message.success('Ticket supprimé');
            }}
          >
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="support-management">
      <Button type="primary" onClick={() => showModal()} style={{ marginBottom: 16 }}>
        Ajouter un support
      </Button>

      <Modal
        title={editingSupport ? "Modifier le support" : "Ajouter un support"}
        open={isModalVisible}
        onOk={form.submit}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="firstName"
            label="Prénom"
            rules={[{ required: true, message: 'Veuillez entrer le prénom' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="lastName"
            label="Nom"
            rules={[{ required: true, message: 'Veuillez entrer le nom' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Veuillez entrer l\'email' },
              { type: 'email', message: 'Email invalide' }
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="password"
            label="Mot de passe"
            rules={[{ required: true, message: 'Veuillez entrer le mot de passe' }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            name="department"
            label="Département"
            initialValue="DSI"
          >
            <Input disabled />
          </Form.Item>

          <Form.Item
            name="role"
            label="Rôle"
            initialValue="DSI"
          >
            <Input disabled />
          </Form.Item>
        </Form>
      </Modal>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
      >
        {ticketStatuses.map(status => (
          <TabPane
            tab={
              <span>
                <Badge count={tickets.filter(t => t.status === status.value).length} offset={[10, 0]}>
                  {status.label}
                </Badge>
              </span>
            }
            key={status.value}
          >
            <Card>
              <div className="filters" style={{ marginBottom: 16, display: 'flex', gap: 16 }}>
                <Input
                  placeholder="Rechercher..."
                  prefix={<SearchOutlined />}
                  value={filters.search}
                  onChange={(e) => setFilters({...filters, search: e.target.value})}
                  style={{ width: 200 }}
                />
                <Select
                  placeholder="Priorité"
                  allowClear
                  style={{ width: 120 }}
                  onChange={(value) => setFilters({...filters, priority: value})}
                >
                  {priorityOptions.map(opt => (
                    <Option key={opt.value} value={opt.value}>
                      <Tag color={opt.color}>{opt.label}</Tag>
                    </Option>
                  ))}
                </Select>
                <Select
                  placeholder="Assigné à"
                  allowClear
                  style={{ width: 180 }}
                  onChange={(value) => setFilters({...filters, assignee: value})}
                >
                  {assigneeOptions.map(assignee => (
                    <Option key={assignee} value={assignee}>
                      {assignee}
                    </Option>
                  ))}
                </Select>
              </div>

              <Table
                columns={columns}
                dataSource={filteredTickets}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 10 }}
                expandable={{
                  expandedRowRender: record => (
                    <div>
                      <p><strong>Description :</strong> {record.description}</p>
                      <Divider />
                      <h4>Historique</h4>
                      <Timeline>
                        <Timeline.Item>
                          Créé le {record.createdAt} par {record.createdBy}
                        </Timeline.Item>
                        {record.comments?.map((comment, index) => (
                          <Timeline.Item key={index} dot={<MessageOutlined />}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                              <Avatar
                                icon={<UserOutlined />}
                                style={{
                                  backgroundColor: comment.author === 'Support' ? '#1890ff' : '#52c41a'
                                }}
                              />
                              <div style={{ marginLeft: '12px' }}>
                                <div style={{ fontWeight: 'bold' }}>{comment.author}</div>
                                <div style={{ fontSize: '12px', color: '#666' }}>{comment.date}</div>
                              </div>
                            </div>
                            <div>{comment.content}</div>
                            {comment.files && comment.files.length > 0 && (
                              <div style={{ marginTop: '8px' }}>
                                <p style={{ fontSize: '12px', color: '#666' }}>Pièces jointes :</p>
                                {comment.files.map((file, fileIndex) => (
                                  <Tag key={fileIndex} style={{ marginRight: '8px' }}>
                                    {file.name}
                                  </Tag>
                                ))}
                              </div>
                            )}
                          </Timeline.Item>
                        ))}
                      </Timeline>
                    </div>
                  ),
                }}
              />
            </Card>
          </TabPane>
        ))}
      </Tabs>

      {/* Modal pour répondre à un ticket */}
      <Modal
        title="Répondre au ticket"
        visible={replyModalVisible}
        onCancel={() => {
          setReplyModalVisible(false);
          replyForm.resetFields();
          setFileList([]);
        }}
        footer={null}
        width={700}
      >
        <Form form={replyForm} onFinish={handleReply} layout="vertical">
          <Form.Item
            name="content"
            label="Votre réponse"
            rules={[{ required: true, message: 'Veuillez entrer une réponse' }]}
          >
            <TextArea 
              rows={4} 
              placeholder="Votre message... (vous pouvez demander des captures d'écran ou des précisions)" 
            />
          </Form.Item>

          <Form.Item
            name="updateStatus"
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
              onRemove={handleRemoveFile}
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
    </div>
  );
};

export default SupportManagement;