import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children, allowedRoles = [] }) => {
  const user = JSON.parse(localStorage.getItem('currentUser'));
  const token = localStorage.getItem('token');

  if (!token || !user) {
    // Non connecté, redirection vers la page de connexion
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // L'utilisateur n'a pas le rôle requis
    switch (user.role) {
      case 'admin':
        return <Navigate to="/admin" replace />;
      case 'support':
        return <Navigate to="/support" replace />;
      default:
        return <Navigate to="/collaborator" replace />;
    }
  }

  // Autorisé, afficher le composant
  return children;
};

export default PrivateRoute; 