import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext.js';
import { Navbar } from './components/Navbar.js';
import { Login } from './pages/auth/Login.js';
import { Register } from './pages/auth/Register.js';
import { AdminDashboard } from './pages/admin/AdminDashboard.js';
import { AdminStores } from './pages/admin/AdminStores.js';
import { AdminUsers } from './pages/admin/AdminUsers.js';
import { UserStores } from './pages/user/UserStores.js';
import { MyRatings } from './pages/user/MyRatings.js';
import { OwnerDashboard } from './pages/owner/OwnerDashboard.js';

export const App: React.FC = () => {
  const { user, role, isAuthenticated, isLoading } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('login');

  // Automatically route user to their role landing tab upon login
  useEffect(() => {
    if (isAuthenticated && role) {
      if (role === 'ADMIN' && (currentTab === 'login' || currentTab === 'register')) {
        setCurrentTab('admin-dashboard');
      } else if (role === 'STORE_OWNER' && (currentTab === 'login' || currentTab === 'register')) {
        setCurrentTab('owner-dashboard');
      } else if (role === 'USER' && (currentTab === 'login' || currentTab === 'register')) {
        setCurrentTab('user-stores');
      }
    } else if (!isAuthenticated && !isLoading) {
      if (currentTab !== 'register' && currentTab !== 'user-stores') {
        setCurrentTab('login');
      }
    }
  }, [isAuthenticated, role, isLoading]);

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-primary)',
          color: 'var(--text-secondary)',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div className="brand-icon" style={{ width: '48px', height: '48px', margin: '0 auto 1rem' }}>
            ★
          </div>
          <div>Initializing StoreRate Hub...</div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    // Public / Auth views
    if (currentTab === 'login') {
      return <Login onNavigate={setCurrentTab} />;
    }
    if (currentTab === 'register') {
      return <Register onNavigate={setCurrentTab} />;
    }

    // Admin views
    if (role === 'ADMIN') {
      switch (currentTab) {
        case 'admin-dashboard':
          return <AdminDashboard onNavigate={setCurrentTab} />;
        case 'admin-stores':
          return <AdminStores />;
        case 'admin-users':
          return <AdminUsers />;
        default:
          return <AdminDashboard onNavigate={setCurrentTab} />;
      }
    }

    // Store Owner views
    if (role === 'STORE_OWNER') {
      return <OwnerDashboard />;
    }

    // Normal User / Public Store directory views
    if (currentTab === 'my-ratings' && isAuthenticated) {
      return <MyRatings />;
    }

    return <UserStores />;
  };

  return (
    <div className="app-container">
      <Navbar currentTab={currentTab} onTabChange={setCurrentTab} />
      <main className="main-content">{renderContent()}</main>
    </div>
  );
};
