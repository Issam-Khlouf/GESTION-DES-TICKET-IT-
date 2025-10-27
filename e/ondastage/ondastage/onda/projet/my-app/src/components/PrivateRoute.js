// components/PrivateRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const PrivateRoute = () => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('currentUser'));

  if (!token || !user) {
    return <Navigate to="/login" />;
  }

  // Protection simple pour démonstration
  return <Outlet />;
};

export default PrivateRoute;
