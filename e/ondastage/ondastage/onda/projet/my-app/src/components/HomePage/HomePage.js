import React from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';
import { Button, Layout } from 'antd';
import { 
  PhoneOutlined, 
  MailOutlined, 
  EnvironmentOutlined,
  FormOutlined,
  CustomerServiceOutlined,
  TeamOutlined,
  SafetyOutlined
} from '@ant-design/icons';
import Header from '../Header/Header';

const { Content } = Layout;

const HomePage = () => {
  return (
    <Layout className="homepage-layout">
      <Header />
      <Content className="homepage-content">
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-content">
            <h1>Bienvenue à l'Office National Des Aéroports</h1>
            <p>Votre partenaire de confiance pour tous les services aéroportuaires au Maroc</p>
            <div className="hero-buttons">
              <Link to="/services">
                <Button type="primary" size="large">
                  Découvrir nos Services
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="services-section" id="services">
          <h2>Nos Services</h2>
          <div className="services-grid">
            <div className="service-card">
              <FormOutlined className="service-icon" />
              <h3>Réclamations</h3>
              <p>Soumettez vos réclamations en ligne</p>
            </div>
            <div className="service-card">
              <CustomerServiceOutlined className="service-icon" />
              <h3>Assistance technique</h3>
              <p>Obtenez de l'aide technique</p>
            </div>
            <div className="service-card">
              <TeamOutlined className="service-icon" />
              <h3>Suggestions</h3>
              <p>Partagez vos idées d'amélioration</p>
            </div>
            <div className="service-card">
              <SafetyOutlined className="service-icon" />
              <h3>Informations</h3>
              <p>Accédez aux informations importantes</p>
            </div>
          </div>
        </section>

        {/* Steps Section */}
        <section className="steps-section">
          <div className="section-content">
            <h2>Comment ça marche ?</h2>
            <div className="steps-container">
              <div className="step">
                <div className="step-number">1</div>
                <h3>Choisissez un service</h3>
                <p>Sélectionnez le service qui correspond à votre besoin</p>
              </div>
              <div className="step">
                <div className="step-number">2</div>
                <h3>Remplissez le formulaire</h3>
                <p>Fournissez les informations nécessaires</p>
              </div>
              <div className="step">
                <div className="step-number">3</div>
                <h3>Suivi et réponse</h3>
                <p>Recevez une réponse rapide à votre demande</p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="contact-section" id="contact">
          <h2>Contactez-nous</h2>
          <div className="contact-grid">
            <div className="contact-card">
              <PhoneOutlined className="contact-icon" />
              <h3>Téléphone</h3>
              <p>+212 5XX-XXXXXX</p>
              <p>+212 5XX-XXXXXX</p>
            </div>
            <div className="contact-card">
              <MailOutlined className="contact-icon" />
              <h3>Email</h3>
              <p>contact@onda.ma</p>
              <p>support@onda.ma</p>
            </div>
            <div className="contact-card">
              <EnvironmentOutlined className="contact-icon" />
              <h3>Adresse</h3>
              <p>Office National Des Aéroports</p>
              <p>Aéroport Mohammed V, Nouaceur</p>
              <p>Casablanca, Maroc</p>
            </div>
          </div>
        </section>
      </Content>
    </Layout>
  );
};

export default HomePage;