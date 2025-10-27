import React, { useState } from 'react';
import { Form, Input, Button, Select, Alert, Space, Row, Col } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, HomeOutlined, BankOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import 'antd/dist/reset.css';
import './Register.css';

const { Option } = Select;

const Register = ({ onRegister }) => {
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      const response = await fetch('http://localhost:5003/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (response.ok) {
        if (onRegister) {
          onRegister(data.user);
        }
        navigate('/login');
      } else {
        setError(data.message || 'Erreur lors de l\'inscription');
      }
    } catch (err) {
      console.error(err);
      setError('Erreur de connexion au serveur');
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h2>Inscription</h2>
        {error && <Alert message={error} type="error" showIcon className="register-alert" />}
        
        <Form
          name="register"
          onFinish={onFinish}
          layout="vertical"
          className="register-form"
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="firstName"
                label="Prénom"
                rules={[{ required: true, message: 'Veuillez entrer votre prénom' }]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="Prénom"
                  size="large"
                />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12}>
              <Form.Item
                name="lastName"
                label="Nom"
                rules={[{ required: true, message: 'Veuillez entrer votre nom' }]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="Nom"
                  size="large"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Veuillez entrer votre email' },
                  { type: 'email', message: 'Email invalide' }
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="Email"
                  size="large"
                />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={12}>
              <Form.Item
                name="password"
                label="Mot de passe"
                rules={[
                  { required: true, message: 'Veuillez entrer votre mot de passe' },
                  { min: 6, message: 'Le mot de passe doit contenir au moins 6 caractères' }
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Mot de passe"
                  size="large"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row>
            <Col span={24}>
              <Form.Item
                name="department"
                label="Département"
                rules={[{ required: true, message: 'Veuillez sélectionner votre département' }]}
              >
                <Select 
                  placeholder="Sélectionnez votre département" 
                  size="large"
                  suffixIcon={<BankOutlined />}
                >
                  <Option value="informatique">Informatique</Option>
                  <Option value="rh">Ressources Humaines</Option>
                  <Option value="finance">Finance</Option>
                  <Option value="marketing">Marketing</Option>
                  <Option value="commercial">Commercial</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row>
            <Col span={24}>
              <Form.Item className="form-actions">
                <Space direction="horizontal" style={{ width: '100%', justifyContent: 'center' }}>
                  <Button type="primary" htmlType="submit" size="large">
                    Créer un compte
                  </Button>
                  <Link to="/" className="home-link">
                    <Button icon={<HomeOutlined />} size="large">
                      Retour à l'accueil
                    </Button>
                  </Link>
                </Space>
              </Form.Item>
            </Col>
          </Row>

          <Row>
            <Col span={24}>
              <div className="register-footer">
                Déjà inscrit ? <Link to="/login">Se connecter</Link>
              </div>
            </Col>
          </Row>
        </Form>
      </div>
    </div>
  );
};

export default Register;
