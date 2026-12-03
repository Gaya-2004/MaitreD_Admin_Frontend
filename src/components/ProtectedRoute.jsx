import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from 'lucide-react';

const ProtectedRoute = ({ children, allowedRoles = null }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          background: 'var(--dark-bg)',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <Loader size={40} style={{ display: 'inline-block' }} className="spinner" />
          <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    if (user.role === 'SUPER_ADMIN') {
      return <Navigate to="/admin-dashboard" replace />;
    }
    if (user.role === 'CASHIER') {
      return <Navigate to="/cashier-dashboard" replace />;
    }
    return <Navigate to="/manager-dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
