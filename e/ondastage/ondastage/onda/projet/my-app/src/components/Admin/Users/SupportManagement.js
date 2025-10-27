import React, { useEffect, useState } from 'react';
import { Table, Button, Modal, Form, Input, message, Popconfirm } from 'antd';
import axios from 'axios';

const SupportManagement = () => {
  const [supports, setSupports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSupport, setEditingSupport] = useState(null);
  const [form] = Form.useForm();

  const fetchSupports = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5003/api/support'); // GET route protégée par JWT si activé
      setSupports(res.data);
    } catch (error) {
      message.error('Erreur lors du chargement des supports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSupports();
  }, []);

  const handleOpenModal = (record = null) => {
    setEditingSupport(record);
    if (record) {
      // Pour la modification, on pré-remplit le formulaire
      form.setFieldsValue({ 
        firstName: record.firstName, 
        lastName: record.lastName, 
        email: record.email, 
        department: 'DSI', // Forcer le département DSI
        newPassword: '' // champ pour le nouveau mot de passe (optionnel)
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        department: 'DSI' // Définir DSI par défaut pour les nouveaux supports
      });
    }
    setModalVisible(true);
  };

  const handleAddOrEdit = async (values) => {
    try {
      if (editingSupport) {
        // Mise à jour des informations de base (y compris le mot de passe si présent)
        const updatedData = {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          department: 'DSI', // Forcer le département DSI
          password: values.newPassword || undefined, // undefined si vide, donc pas modifié
          status: 'active' // Forcer le statut actif
        };
        await axios.put(`http://localhost:5003/api/support/${editingSupport.id}`, updatedData);
        
        // Mise à jour immédiate de l'état local
        setSupports(prevSupports => 
          prevSupports.map(support => 
            support.id === editingSupport.id 
              ? { ...support, ...updatedData }
              : support
          )
        );
        
        message.success('Support modifié avec succès');
      } else {
        // Création d'un nouveau support
        const newSupport = {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          password: values.password, // Pour la création, le mot de passe est requis
          department: 'DSI', // Forcer le département DSI
          status: 'active' // Forcer le statut actif
        };
        const response = await axios.post('http://localhost:5003/api/support', newSupport);
        
        // Mise à jour immédiate de l'état local avec le nouveau support
        setSupports(prevSupports => [...prevSupports, response.data]);
        
        message.success('Support ajouté avec succès');
      }
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error("Erreur lors de l'enregistrement");
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5003/api/support/${id}`);
      
      // Mise à jour immédiate de l'état local
      setSupports(prevSupports => prevSupports.filter(support => support.id !== id));
      
      message.success('Support supprimé');
    } catch (error) {
      message.error('Erreur lors de la suppression');
    }
  };

  const columns = [
    { title: 'Prénom', dataIndex: 'firstName' },
    { title: 'Nom', dataIndex: 'lastName' },
    { title: 'Email', dataIndex: 'email' },
    { title: 'Département', dataIndex: 'department' },
    {
      title: 'Actions',
      render: (_, record) => (
        <>
          <Button type="link" onClick={() => handleOpenModal(record)}>Modifier</Button>
          <Popconfirm title="Confirmer la suppression ?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger>Supprimer</Button>
          </Popconfirm>
        </>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <h2>Gestion des supports</h2>
      <Button type="primary" onClick={() => handleOpenModal()}>
        Ajouter un support
      </Button>
      <Table dataSource={supports} columns={columns} rowKey="id" loading={loading} style={{ marginTop: 16 }} />
      
      <Modal
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        title={editingSupport ? "Modifier un support" : "Ajouter un support"}
        onOk={() => form.submit()}
        okText="Enregistrer"
        cancelText="Annuler"
      >
        <Form form={form} layout="vertical" onFinish={handleAddOrEdit}>
          <Form.Item name="firstName" label="Prénom" rules={[{ required: true, message: 'Ce champ est requis' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="lastName" label="Nom" rules={[{ required: true, message: 'Ce champ est requis' }]}>
            <Input />
          </Form.Item>
          <Form.Item 
            name="email" 
            label="Email" 
            rules={[
              { required: true, message: 'Ce champ est requis' },
              { type: 'email', message: 'Email invalide' },
              { pattern: /^[a-zA-Z0-9._%+-]+@onda\.ma$/, message: "L'email doit se terminer par @onda.ma" }
            ]}
          >
            <Input />
          </Form.Item>
          
          {editingSupport ? (
            <Form.Item
              name="newPassword"
              label="Nouveau mot de passe (optionnel)"
              rules={[{ min: 6, message: 'Minimum 6 caractères' }]}
            >
              <Input.Password placeholder="Laisser vide pour ne pas changer" />
            </Form.Item>
          ) : (
            <Form.Item
              name="password"
              label="Mot de passe"
              rules={[
                { required: true, message: 'Ce champ est requis' },
                { min: 6, message: 'Minimum 6 caractères' }
              ]}
            >
              <Input.Password />
            </Form.Item>
          )}
          
          <Form.Item 
            name="department" 
            label="Département" 
            initialValue="DSI"
          >
            <Input disabled />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SupportManagement;
