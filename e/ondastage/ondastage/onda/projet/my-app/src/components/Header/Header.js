import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Dropdown, Menu } from 'antd';
import { 
  DownOutlined, 
  FormOutlined,
  CustomerServiceOutlined,
  TeamOutlined,
  SafetyOutlined
} from '@ant-design/icons';
import './Header.css';
import ondaLogo from './onda.png';

const Header = () => {
  const navigate = useNavigate();

  const scrollToSection = (sectionId) => {
    navigate('/');
    setTimeout(() => {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const servicesMenu = (
    <Menu>
      <Menu.Item key="1" icon={<FormOutlined />}>
        <Link to="/services/reclamations">
          <h4>Réclamations</h4>
          <p>Soumettez vos réclamations en ligne</p>
        </Link>
      </Menu.Item>
      <Menu.Item key="2" icon={<CustomerServiceOutlined />}>
        <Link to="/services/assistance">
          <h4>Assistance technique</h4>
          <p>Obtenez de l'aide technique</p>
        </Link>
      </Menu.Item>
      <Menu.Item key="3" icon={<TeamOutlined />}>
        <Link to="/services/suggestions">
          <h4>Suggestions</h4>
          <p>Partagez vos idées d'amélioration</p>
        </Link>
      </Menu.Item>
      <Menu.Item key="4" icon={<SafetyOutlined />}>
        <Link to="/services/information">
          <h4>Informations</h4>
          <p>Accédez aux informations importantes</p>
        </Link>
      </Menu.Item>
    </Menu>
  );

  return (
    <header className="onda-header">
      <div className="header-container">
        <div className="logo-container">
          <Link to="/">
            <img src={ondaLogo} alt="ONDA Logo" className="logo" />
          </Link>
        </div>
        <nav className="nav-menu">
          <Link to="/" className="nav-link">Accueil</Link>
          <span 
            className="nav-link" 
            onClick={() => scrollToSection('services')}
            style={{ cursor: 'pointer' }}
          >
            Services <DownOutlined />
          </span>
          <span 
            className="nav-link" 
            onClick={() => scrollToSection('contact')}
            style={{ cursor: 'pointer' }}
          >
            Contact
          </span>
          <div className="auth-buttons">
            <Link to="/register" className="nav-link register-btn">Créer un compte</Link>
            <Link to="/login" className="nav-link login-btn">Connexion</Link>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;