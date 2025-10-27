import React, { useState } from 'react';
import { Form, Input, Select, Upload, Button, message, Card } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { TextArea } = Input;
const { Option } = Select;

const CreateTicket = () => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Récupérer l'utilisateur connecté
  const user = JSON.parse(localStorage.getItem('currentUser'));
  
  // Si pas d'utilisateur connecté, rediriger vers login
  if (!user) {
    message.error('Veuillez vous connecter pour créer un ticket');
    navigate('/login');
    return null;
  }

  const onFinish = async (values) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('description', values.description);
      formData.append('priority', values.priority);
      formData.append('created_by', user.id);

      fileList.forEach((file) => {
        formData.append('files', file.originFileObj);
      });

      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5003/api/tickets', {
        method: 'POST',
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        message.success('Ticket créé avec succès!');
        form.resetFields();
        setFileList([]);
        // Rediriger vers la liste des tickets après création
        navigate('/tickets');
      } else {
        const errorData = await response.json();
        message.error('Erreur: ' + (errorData.message || 'Création échouée'));
      }
    } catch (error) {
      console.error('Erreur:', error);
      message.error('Erreur lors de la création du ticket');
    } finally {
      setLoading(false);
    }
  };

  const uploadProps = {
    beforeUpload: (file) => {
      const isValidSize = file.size / 1024 / 1024 < 5; // Limite de 5MB
      if (!isValidSize) {
        message.error('Le fichier doit être inférieur à 5MB!');
        return false;
      }
      setFileList([...fileList, file]);
      return false; // Empêche le téléchargement automatique
    },
    onRemove: (file) => {
      setFileList((prevList) => prevList.filter((f) => f.uid !== file.uid));
    },
    fileList,
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <Card title="Créer un nouveau ticket">
        <Form 
          form={form} 
          layout="vertical" 
          onFinish={onFinish}
          initialValues={{ priority: 'moyenne' }}
        >
          <Form.Item
            name="title"
            label="Titre"
            rules={[{ required: true, message: 'Veuillez entrer un titre' }]}
          >
            <Input placeholder="Entrez un titre clair pour votre problème" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Veuillez décrire votre problème' }]}
          >
            <TextArea 
              rows={4} 
              placeholder="Décrivez en détail le problème rencontré"
              showCount
              maxLength={1000}
            />
          </Form.Item>

          <Form.Item
            name="priority"
            label="Priorité"
            rules={[{ required: true, message: 'Veuillez sélectionner une priorité' }]}
          >
            <Select placeholder="Sélectionnez le niveau de priorité">
              <Option value="basse">Faible</Option>
              <Option value="moyenne">Normale</Option>
              <Option value="haute">Urgente</Option>
            </Select>
          </Form.Item>

          <Form.Item label="Pièces jointes">
            <Upload {...uploadProps} multiple>
              <Button icon={<UploadOutlined />}>Ajouter des fichiers</Button>
            </Upload>
            <div style={{ marginTop: '8px', color: '#666' }}>
              Formats acceptés: Images, PDF, Word (Max: 5MB par fichier)
            </div>
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              block
            >
              Créer le ticket
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default CreateTicket;
