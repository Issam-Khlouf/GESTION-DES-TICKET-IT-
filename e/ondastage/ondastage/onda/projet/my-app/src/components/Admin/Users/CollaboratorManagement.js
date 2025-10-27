import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  message,
  Popconfirm,
  Tag
} from 'antd';
import {
  UserAddOutlined,
  EditOutlined,
  DeleteOutlined,
  LockOutlined,
  UnlockOutlined
} from '@ant-design/icons';
import axios from 'axios';
import './CollaboratorManagement.css';

const { Option } = Select;

const CollaboratorManagement = () => {
  const [collaborators, setCollaborators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCollaborator, setEditingCollaborator] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchCollaborators();
  }, []);

  const fetchCollaborators = async () => {
    try {
      const res = await axios.get('http://localhost:5003/api/collaborateurs');
      setCollaborators(res.data);
      setLoading(false);
    } catch (error) {
      message.error('Erreur lors du chargement des collaborateurs');
      setLoading(false);
    }
  };

  const handleAddEdit = async (values) => {
    try {
      const userData = {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        department: values.department
      };

      if (editingCollaborator) {
        const response = await axios.put(`http://localhost:5003/api/collaborateurs/${editingCollaborator.id}`, userData);
        
        // Mise à jour immédiate de l'état local
        setCollaborators(prevCollaborators => 
          prevCollaborators.map(collaborator => 
            collaborator.id === editingCollaborator.id 
              ? { ...collaborator, ...response.data }
              : collaborator
          )
        );
        
        message.success('Collaborateur modifié avec succès');
      } else {
        const response = await axios.post('http://localhost:5003/api/auth/register', userData);
        
        // Mise à jour immédiate de l'état local avec le nouveau collaborateur
        setCollaborators(prevCollaborators => [...prevCollaborators, response.data]);
        
        message.success('Collaborateur ajouté avec succès');
      }

      setModalVisible(false);
      form.resetFields();
      setEditingCollaborator(null);
    } catch (error) {
      console.error(error);
      message.error("Erreur lors de l'opération");
    }
  };

  const handleDelete = async (collaboratorId) => {
    try {
      await axios.delete(`http://localhost:5003/api/collaborateurs/${collaboratorId}`);
      
      // Mise à jour immédiate de l'état local
      setCollaborators(prevCollaborators => 
        prevCollaborators.filter(collaborator => collaborator.id !== collaboratorId)
      );
      
      message.success('Collaborateur supprimé avec succès');
    } catch (error) {
      message.error('Erreur lors de la suppression');
    }
  };

  const handleToggleStatus = async (collaborator) => {
    try {
      await axios.patch(`http://localhost:5003/api/collaborateurs/${collaborator.id}/status`, {
        status: collaborator.status === 'active' ? 'inactive' : 'active'
      });
      message.success(`Compte ${collaborator.status === 'active' ? 'désactivé' : 'activé'} avec succès`);
      fetchCollaborators();
    } catch (error) {
      message.error('Erreur lors du changement de statut');
    }
  };

  const showEditModal = (collaborator) => {
    setEditingCollaborator(collaborator);
    form.setFieldsValue({
      firstName: collaborator.firstName,
      lastName: collaborator.lastName,
      email: collaborator.email,
      department: collaborator.department,
      role: 'collaborateur'
    });
    setModalVisible(true);
  };

  const columns = [
    {
      title: 'Nom',
      dataIndex: 'lastName',
      key: 'lastName',
    },
    {
      title: 'Prénom',
      dataIndex: 'firstName',
      key: 'firstName',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Département',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => showEditModal(record)}
          >
            Modifier
          </Button>
          <Popconfirm
            title="Êtes-vous sûr de vouloir supprimer ce collaborateur ?"
            onConfirm={() => handleDelete(record.id)}
            okText="Oui"
            cancelText="Non"
          >
            <Button type="primary" danger icon={<DeleteOutlined />}>
              Supprimer
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="collaborator-management">
      <div className="page-header">
        <h1>Gestion des Collaborateurs</h1>
        <Button
          type="primary"
          icon={<UserAddOutlined />}
          onClick={() => {
            setEditingCollaborator(null);
            form.resetFields();
            setModalVisible(true);
          }}
        >
          Ajouter un collaborateur
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={collaborators}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingCollaborator ? 'Modifier le collaborateur' : 'Ajouter un collaborateur'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingCollaborator(null);
          form.resetFields();
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleAddEdit}
          initialValues={{ role: 'collaborateur', status: 'active' }}
        >
          <Form.Item
            name="firstName"
            label="Prénom"
            rules={[{ required: true, message: 'Le prénom est requis' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="lastName"
            label="Nom"
            rules={[{ required: true, message: 'Le nom est requis' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, type: 'email', message: 'Email invalide' }]}
          >
            <Input />
          </Form.Item>

          {!editingCollaborator && (
            <Form.Item
              name="password"
              label="Mot de passe"
              rules={[{ required: true, message: 'Le mot de passe est requis' }]}
            >
              <Input.Password />
            </Form.Item>
          )}

          <Form.Item
            name="department"
            label="Département"
            rules={[{ required: true, message: 'Le département est requis' }]}
          >
            <Select>
              <Option value="IT">IT</Option>
              <Option value="RH">RH</Option>
              <Option value="Finance">Finance</Option>
              <Option value="Marketing">Marketing</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingCollaborator ? 'Modifier' : 'Ajouter'}
              </Button>
              <Button onClick={() => {
                setModalVisible(false);
                setEditingCollaborator(null);
                form.resetFields();
              }}>
                Annuler
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CollaboratorManagement;
