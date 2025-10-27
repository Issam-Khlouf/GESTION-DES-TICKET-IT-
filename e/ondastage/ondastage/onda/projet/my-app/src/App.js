import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Layout, Spin, message } from 'antd';
import authService from './services/auth.service';
import notificationService from './components/Notifications/NotificationService';


import HomePage from './components/HomePage/HomePage';
import Login from './components/Auth/Login';
import Register from './components/Register/Register';
import Welcome from './components/Welcome/Welcome';
import AdminDashboard from './components/AdminWelcome/AdminDashboard';
import UserManagement from './components/AdminWelcome/UserManagement';
import CollaboratorManagement from './components/AdminWelcome/CollaboratorManagement';
import SupportManagement from './components/AdminWelcome/SupportManagement';
import StatisticsPage from './components/StatisticsPage/StatisticsPage';
import TicketList from './components/Tickets/TicketList';
import TicketDetail from './components/Tickets/TicketDetail';
import CreateTicket from './components/Tickets/CreateTicket';
import PrivateRoute from './components/Auth/PrivateRoute';
import RoleProtectedRoute from './components/RoleProtectedRoute';
import NotificationBell from './components/Notifications/NotificationBell';
import SupportTicketList from './components/Support/SupportTicketList';
import SupportTicketDetail from './components/Support/SupportTicketDetail';
import AdminLayout from './components/Admin/AdminLayout';
import CollaboratorLayout from './components/Collaborator/CollaboratorLayout';
import SupportLayout from './components/Support/SupportLayout';

import './App.css';

const { Content } = Layout;

// Layout pour les pages d'authentification (sans header/sidebar)
const AuthLayout = ({ children }) => (
  <Layout className="auth-layout">
    <Content>{children}</Content>
  </Layout>
);

// Layout principal (pour les pages publiques comme HomePage)
const PublicLayout = ({ children }) => (
  <Layout className="public-layout">
    <Content className="main-content">{children}</Content>
  </Layout>
);

// Layout collaborateur (sans header et sans sidebar)
const MainCollaboratorLayout = ({ children }) => (
  <Layout className="collaborator-layout">
    <Content className="main-content">{children}</Content>
  </Layout>
);

// Composant pour choisir le layout approprié
const LayoutSelector = ({ children }) => {
  const location = useLocation();
  
  // Pages d'authentification
  if (location.pathname === '/login' || location.pathname === '/register') {
    return <AuthLayout>{children}</AuthLayout>;
  }
  
  // Pages collaborateur
  if (location.pathname.startsWith('/tickets')) {
    return <MainCollaboratorLayout>{children}</MainCollaboratorLayout>;
  }
  
  // Page d'accueil et autres pages publiques
  if (location.pathname === '/') {
    return <PublicLayout>{children}</PublicLayout>;
  }
  
  // Layout par défaut pour les autres pages
  return (
    <Layout>
      <Content className="main-content">{children}</Content>
    </Layout>
  );
};

const AppContent = ({ auth, handleLogin, handleRegister, handleLogout }) => {
  return (
    <LayoutSelector>
      <Routes>
        {/* Pages publiques */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register onRegister={handleRegister} />} />

        {/* Routes Collaborateur */}
        <Route
          path="/collaborator/*"
          element={
            <PrivateRoute allowedRoles={['collaborateur']}>
              <CollaboratorLayout />
            </PrivateRoute>
          }
        />

        {/* Routes Support */}
        <Route
          path="/support/*"
          element={
            <PrivateRoute allowedRoles={['support']}>
              <SupportLayout />
            </PrivateRoute>
          }
        />

        {/* Routes Admin */}
        <Route
          path="/admin/*"
          element={
            <PrivateRoute allowedRoles={['admin']}>
              <AdminLayout />
            </PrivateRoute>
          }
        />

        {/* Redirection par défaut selon le rôle */}
        <Route
          path="*"
          element={
            <PrivateRoute>
              {({ user }) => {
                switch (user.role) {
                  case 'admin':
                    return <Navigate to="/admin" replace />;
                  case 'support':
                    return <Navigate to="/support" replace />;
                  default:
                    return <Navigate to="/collaborator" replace />;
                }
              }}
            </PrivateRoute>
          }
        />
      </Routes>
    </LayoutSelector>
  );
};

function App() {
  const [auth, setAuth] = useState({
    user: null,
    token: null,
    loading: true,
  });

  useEffect(() => {
    const user = authService.getCurrentUser();
    const token = authService.getToken();

    if (token && user) {
      setAuth({ user, token, loading: false });
    } else {
      setAuth(prev => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    // Initialiser le service de notification
    notificationService.connect();

    // Nettoyer la connexion lors du démontage
    return () => {
      notificationService.disconnect();
    };
  }, []);

  const handleRegister = async (formData) => {
    try {
      const response = await authService.register(formData);
      const { user, token } = response;

      setAuth({ user, token, loading: false });
      message.success('Inscription réussie !');
    } catch (error) {
      message.error(error.message || "Erreur lors de l'inscription");
    }
  };

  const handleLogin = async (credentials) => {
    try {
      const response = await authService.login(credentials.email, credentials.password);
      const { user, token } = response;
      
      setAuth({ user, token, loading: false });
      message.success('Connexion réussie !');
    } catch (error) {
      message.error(error.message || 'Erreur lors de la connexion');
    }
  };

  const handleLogout = () => {
    authService.logout();
    setAuth({ user: null, token: null, loading: false });
    message.success('Déconnexion réussie');
  };

  if (auth.loading) {
    return (
      <div className="app-loading">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AppContent
        auth={auth}
        handleLogin={handleLogin}
        handleRegister={handleRegister}
        handleLogout={handleLogout}
      />
    </BrowserRouter>
  );
}

export default App;