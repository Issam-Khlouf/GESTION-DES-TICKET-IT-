import React, { useState } from 'react';
import { Form, Input, Button, Alert, Space } from 'antd';
import { UserOutlined, LockOutlined, HomeOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css';

const Login = ({ onLogin }) => {
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const onFinish = async (values) => {
    const { email, password } = values;

    try {
      const response = await fetch('http://localhost:5003/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Appel de la fonction onLogin passée en props
        if (onLogin) {
          onLogin(data.user);
        }

        // Stockage des informations utilisateur
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);

        // Redirection selon le rôle
        switch (data.user.role) {
          case 'admin':
            navigate('/admin');
            break;
          case 'support':
            navigate('/support');
            break;
          default:
            navigate('/collaborator');
            break;
        }
      } else {
        setError(data.message || 'Email ou mot de passe incorrect.');
      }
    } catch (err) {
      console.error(err);
      setError('Erreur de connexion au serveur.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Connexion</h2>
        
        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            className="login-alert"
          />
        )}

        <Form
          name="login"
          onFinish={onFinish}
          layout="vertical"
          className="login-form"
        >
          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Veuillez entrer votre email' },
              { type: 'email', message: 'Email invalide' }
            ]}
          >
            <Input 
              prefix={<UserOutlined />} 
              placeholder="Email" 
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Veuillez entrer votre mot de passe' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Mot de passe"
              size="large"
            />
          </Form.Item>

          <Form.Item>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button type="primary" htmlType="submit" block size="large">
                Se connecter
              </Button>
              <Link to="/" className="home-link">
                <Button icon={<HomeOutlined />} block>
                  Retour à l'accueil
                </Button>
              </Link>
            </Space>
          </Form.Item>

          <div className="login-footer">
            <span>Pas encore de compte ? </span>
            <Button type="link" onClick={() => navigate('/register')}>
              Créer un compte
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
};

export default Login; 