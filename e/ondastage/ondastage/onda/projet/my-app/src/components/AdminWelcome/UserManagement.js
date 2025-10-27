import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  message,
  Popconfirm,
  Tag,
  Tooltip
} from 'antd';
import {
  UserAddOutlined,
  EditOutlined,
  DeleteOutlined,
  LockOutlined,
  EyeInvisibleOutlined,
  EyeTwoTone,
  EyeOutlined
} from '@ant-design/icons';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingUser, setEditingUser] = useState(null);
  const [showPasswords, setShowPasswords] = useState(false);

  // Simuler le chargement des utilisateurs
  useEffect(() => {
    // Dans un cas réel, ceci serait un appel API
    const mockUsers = [
      {
        id: 1,
        firstName: 'Marie',
        lastName: 'Lambert',
        email: 'marie@example.com',
        password: 'password123',
        role: 'support',
        department: 'DSI',
        status: 'actif'
      },
      {
        id: 2,
        firstName: 'Jean',
        lastName: 'Support',
        email: 'support@example.com',
        password: 'support123',
        role: 'support',
        department: 'DSI',
        status: 'actif'
      }
    ];

    setUsers(mockUsers);
    setLoading(false);
  }, []);

  const columns = [
    {
      title: 'Nom',
      dataIndex: 'lastName',
      key: 'lastName',
      sorter: (a, b) => a.lastName.localeCompare(b.lastName),
    },
    {
      title: 'Prénom',
      dataIndex: 'firstName',
      key: 'firstName',
      sorter: (a, b) => a.firstName.localeCompare(b.firstName),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: (
        <Space>
          Mot de passe
          <Tooltip title={showPasswords ? "Masquer les mots de passe" : "Afficher les mots de passe"}>
            <Button
              type="text"
              icon={showPasswords ? <EyeInvisibleOutlined /> : <EyeOutlined />}
              onClick={() => setShowPasswords(!showPasswords)}
              size="small"
            />
          </Tooltip>
        </Space>
      ),
      dataIndex: 'password',
      key: 'password',
      render: (password) => showPasswords ? password : '••••••••',
    },
    {
      title: 'Rôle',
      dataIndex: 'role',
      key: 'role',
      render: role => (
        <Tag color="blue">SUPPORT</Tag>
      ),
    },
    {
      title: 'Département',
      dataIndex: 'department',
      key: 'department',
      render: () => (
        <Tag color="cyan">DSI</Tag>
      ),
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: status => (
        <Tag color={status === 'actif' ? 'green' : 'red'}>
          {status.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            Modifier
          </Button>
          <Popconfirm
            title="Êtes-vous sûr de vouloir supprimer cet utilisateur ?"
            onConfirm={() => handleDelete(record.id)}
            okText="Oui"
            cancelText="Non"
          >
            <Button type="primary" danger icon={<DeleteOutlined />}>
              Supprimer
            </Button>
          </Popconfirm>
          <Button
            icon={<LockOutlined />}
            onClick={() => handleResetPassword(record.id)}
          >
            Réinitialiser MDP
          </Button>
        </Space>
      ),
    },
  ];

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    form.setFieldsValue({
      ...user,
      password: '' // On ne montre pas le mot de passe existant
    });
    setIsModalVisible(true);
  };

  const handleDelete = (userId) => {
    // Dans un cas réel, ceci serait un appel API
    setUsers(users.filter(user => user.id !== userId));
    message.success('Utilisateur supprimé avec succès');
  };

  const handleResetPassword = (userId) => {
    // Dans un cas réel, ceci serait un appel API
    message.success('Un email de réinitialisation a été envoyé à l\'utilisateur');
  };

  const handleModalOk = () => {
    form.validateFields().then(values => {
      // Ajouter automatiquement le rôle support et département DSI
      const userData = {
        ...values,
        role: 'support',
        department: 'DSI'
      };

      if (editingUser) {
        // Mise à jour d'un utilisateur existant
        setUsers(users.map(user => 
          user.id === editingUser.id 
            ? { 
                ...user, 
                ...userData,
                password: userData.password || user.password
              } 
            : user
        ));
        message.success('Utilisateur mis à jour avec succès');
      } else {
        // Création d'un nouvel utilisateur
        const newUser = {
          id: users.length + 1,
          ...userData,
          status: 'actif'
        };
        setUsers([...users, newUser]);
        message.success('Utilisateur créé avec succès');
      }
      setIsModalVisible(false);
      form.resetFields();
    });
  };

  return (
    <div className="user-management">
      <div style={{ marginBottom: 16 }}>
        <Button
          type="primary"
          icon={<UserAddOutlined />}
          onClick={handleAdd}
        >
          Ajouter un utilisateur
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={users}
        loading={loading}
        rowKey="id"
      />

      <Modal
        title={editingUser ? "Modifier l'utilisateur" : "Ajouter un utilisateur"}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ 
            role: 'support',
            department: 'DSI'
          }}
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
            rules={[
              { 
                required: !editingUser, 
                message: 'Veuillez entrer le mot de passe' 
              }
            ]}
          >
            <Input.Password
              placeholder={editingUser ? "Laisser vide pour ne pas modifier" : "Entrez le mot de passe"}
              iconRender={visible => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            />
          </Form.Item>

          {/* Les champs rôle et département sont supprimés car ils sont fixes */}
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagement;
