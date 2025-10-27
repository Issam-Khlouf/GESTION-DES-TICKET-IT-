import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Switch, Spin } from 'antd';
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Option } = Select;

const CollaboratorManagement = () => {
  const [collaborators, setCollaborators] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingCollaborator, setEditingCollaborator] = useState(null);
  const [form] = Form.useForm();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);

  const departments = ['DSI', 'RH', 'Finance', 'Marketing'];

  const fetchCollaborators = async () => {
    try {
      const response = await axios.get('http://localhost:5003/api/auth');
      setCollaborators(response.data);
      setLoading(false);
    } catch (error) {
      message.error('Erreur lors du chargement des collaborateurs');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollaborators();
  }, []);

  const showModal = (collaborator = null) => {
    if (collaborator) {
      form.setFieldsValue({
        firstName: collaborator.firstName,
        lastName: collaborator.lastName,
        email: collaborator.email,
        password: collaborator.password,
        department: collaborator.department,
      });
      setEditingCollaborator(collaborator);
    } else {
      form.resetFields();
      setEditingCollaborator(null);
    }
    setIsModalVisible(true);
    setShowPassword(false);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      values.role = 'collaborateur'; // Forcer le rôle collaborateur
      values.department = 'DSI'; // Forcer le département DSI

      if (editingCollaborator) {
        // Modification d'un collaborateur existant
        await axios.put(`http://localhost:5003/api/auth/${editingCollaborator.id}`, values);
        await fetchCollaborators(); // Recharger les données après modification
        message.success('Collaborateur modifié avec succès');
      } else {
        // Ajout d'un nouveau collaborateur
        try {
          await axios.post('http://localhost:5003/api/auth/register', values);
          await fetchCollaborators(); // Recharger les données après ajout
          message.success('Collaborateur ajouté avec succès');
        } catch (error) {
          if (error.response && error.response.data) {
            message.error(error.response.data.message || 'Erreur lors de l\'ajout du collaborateur');
          } else {
            message.error('Erreur lors de l\'ajout du collaborateur');
          }
          console.error('Erreur détaillée:', error);
          return;
        }
      }

      setIsModalVisible(false);
      form.resetFields();
    } catch (error) {
      console.error('Erreur de validation:', error);
      message.error('Veuillez vérifier les informations saisies');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5003/api/auth/${id}`);
      await fetchCollaborators(); // Recharger les données après suppression
      message.success('Collaborateur supprimé avec succès');
    } catch (error) {
      message.error('Erreur lors de la suppression du collaborateur');
    }
  };

  const columns = [
    { title: 'Prénom', dataIndex: 'firstName', key: 'firstName' },
    { title: 'Nom', dataIndex: 'lastName', key: 'lastName' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    {
      title: 'Mot de passe',
      dataIndex: 'password',
      key: 'password',
      render: () => '••••••••'
    },
    { title: 'Département', dataIndex: 'department', key: 'department' },
    { title: 'Rôle', dataIndex: 'role', key: 'role' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <Button onClick={() => showModal(record)}>Modifier</Button>
          <Button danger onClick={() => handleDelete(record.id)}>Supprimer</Button>
        </div>
      )
    }
  ];

  if (loading) {
    return <Spin size="large" style={{ display: 'flex', justifyContent: 'center', marginTop: 50 }} />;
  }

  return (
    <div style={{ padding: 24 }}>
      <Button type="primary" style={{ marginBottom: 16 }} onClick={() => showModal()}>
        Ajouter collaborateur
      </Button>

      <Table
        dataSource={collaborators}
        columns={columns}
        rowKey="id"
        bordered
        pagination={{ pageSize: 5 }}
      />

      <Modal
        title={editingCollaborator ? "Modifier collaborateur" : "Ajouter collaborateur"}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        okText={editingCollaborator ? "Mettre à jour" : "Ajouter"}
        cancelText="Annuler"
        width={700}
      >
        <Form form={form} layout="vertical">
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item
              label="Prénom"
              name="firstName"
              rules={[{ required: true, message: 'Ce champ est obligatoire' }]}
              style={{ flex: 1 }}
            >
              <Input />
            </Form.Item>

            <Form.Item
              label="Nom"
              name="lastName"
              rules={[{ required: true, message: 'Ce champ est obligatoire' }]}
              style={{ flex: 1 }}
            >
              <Input />
            </Form.Item>
          </div>

          <Form.Item
            label="Email"
            name="email"
            rules={[{ required: true, type: 'email', message: 'Email invalide' }]}
          >
            <Input disabled={!!editingCollaborator} />
          </Form.Item>

          <Form.Item
            label={(
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Mot de passe</span>
                <Switch
                  checkedChildren={<EyeOutlined />}
                  unCheckedChildren={<EyeInvisibleOutlined />}
                  checked={showPassword}
                  onChange={setShowPassword}
                  size="small"
                />
              </div>
            )}
            name="password"
            rules={[{ required: true, message: 'Ce champ est obligatoire' }]}
          >
            <Input.Password
              visibilityToggle={false}
              type={showPassword ? 'text' : 'password'}
            />
          </Form.Item>

          <Form.Item
            label="Département"
            name="department"
            rules={[{ required: true, message: 'Ce champ est obligatoire' }]}
          >
            <Select>
              {departments.map(dept => (
                <Option key={dept} value={dept}>{dept}</Option>
              ))}
            </Select>
          </Form.Item>

        </Form>
      </Modal>
    </div>
  );
};

export default CollaboratorManagement;
