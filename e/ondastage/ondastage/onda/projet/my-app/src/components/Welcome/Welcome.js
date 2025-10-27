import React from 'react';
import { Card, Row, Col, Button } from 'antd';
import { Link } from 'react-router-dom';
import { PlusOutlined, UnorderedListOutlined } from '@ant-design/icons';
import NotificationBell from '../Notifications/NotificationBell';
import './Welcome.css';

const Welcome = ({ user }) => {
  return (
    <div className="welcome-container">
      <div className="welcome-header">
        <h1>Bienvenue, {user?.name || 'Collaborateur'}</h1>
        {user && <NotificationBell />}
      </div>

      <Row gutter={[16, 16]} className="welcome-actions">
        <Col xs={24} sm={12} md={8}>
          <Card
            hoverable
            className="welcome-card"
          >
            <Link to="/tickets/create">
              <Button type="primary" icon={<PlusOutlined />} size="large" block>
                Créer un nouveau ticket
              </Button>
            </Link>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card
            hoverable
            className="welcome-card"
          >
            <Link to="/tickets">
              <Button type="default" icon={<UnorderedListOutlined />} size="large" block>
                Voir mes tickets
              </Button>
            </Link>
          </Card>
        </Col>
      </Row>

      <div className="welcome-info">
        <h2>Comment ça marche ?</h2>
        <Card className="info-card">
          <ol>
            <li>Créez un nouveau ticket en décrivant votre problème technique</li>
            <li>Ajoutez des captures d'écran ou des documents si nécessaire</li>
            <li>Suivez l'état de votre ticket et les réponses des techniciens</li>
            <li>Recevez des notifications en temps réel sur l'avancement</li>
          </ol>
        </Card>
      </div>
    </div>
  );
};

export default Welcome; 