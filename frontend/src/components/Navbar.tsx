import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { ChangePasswordModal } from './ChangePasswordModal.js';
import {
  Star,
  LogOut,
  Key,
  LayoutDashboard,
  Store,
  Users,
  Award,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, onTabChange }) => {
  const { user, role, logout, isAuthenticated } = useAuth();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const getRoleBadge = () => {
    switch (role) {
      case 'ADMIN':
        return <span className="badge badge-admin">Admin</span>;
      case 'STORE_OWNER':
        return <span className="badge badge-owner">Owner</span>;
      case 'USER':
        return <span className="badge badge-user">User</span>;
      default:
        return null;
    }
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <button
              onClick={() => onTabChange(role === 'ADMIN' ? 'admin-dashboard' : role === 'STORE_OWNER' ? 'owner-dashboard' : 'user-stores')}
              className="brand-logo"
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              <div className="brand-icon">
                <Star size={20} fill="#ffffff" />
              </div>
              <span>StoreRate <span style={{ color: '#818cf8', fontWeight: 400 }}>Hub</span></span>
            </button>

            {isAuthenticated && (
              <nav className="nav-links">
                {role === 'ADMIN' && (
                  <>
                    <button
                      className={`nav-link ${currentTab === 'admin-dashboard' ? 'active' : ''}`}
                      onClick={() => onTabChange('admin-dashboard')}
                    >
                      <LayoutDashboard size={16} /> Dashboard
                    </button>
                    <button
                      className={`nav-link ${currentTab === 'admin-stores' ? 'active' : ''}`}
                      onClick={() => onTabChange('admin-stores')}
                    >
                      <Store size={16} /> Stores
                    </button>
                    <button
                      className={`nav-link ${currentTab === 'admin-users' ? 'active' : ''}`}
                      onClick={() => onTabChange('admin-users')}
                    >
                      <Users size={16} /> Users
                    </button>
                  </>
                )}

                {role === 'USER' && (
                  <>
                    <button
                      className={`nav-link ${currentTab === 'user-stores' ? 'active' : ''}`}
                      onClick={() => onTabChange('user-stores')}
                    >
                      <Store size={16} /> Browse Stores
                    </button>
                    <button
                      className={`nav-link ${currentTab === 'my-ratings' ? 'active' : ''}`}
                      onClick={() => onTabChange('my-ratings')}
                    >
                      <Award size={16} /> My Ratings
                    </button>
                  </>
                )}

                {role === 'STORE_OWNER' && (
                  <>
                    <button
                      className={`nav-link ${currentTab === 'owner-dashboard' ? 'active' : ''}`}
                      onClick={() => onTabChange('owner-dashboard')}
                    >
                      <LayoutDashboard size={16} /> Store Dashboard
                    </button>
                  </>
                )}
              </nav>
            )}
          </div>

          <div className="nav-user">
            {isAuthenticated && user ? (
              <>
                <div className="user-info">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <span className="user-name" title={user.name}>{user.name}</span>
                    {getRoleBadge()}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setIsPasswordModalOpen(true)}
                    title="Change Password"
                  >
                    <Key size={14} /> Password
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={logout}
                    title="Log Out"
                  >
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  className={`btn ${currentTab === 'login' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                  onClick={() => onTabChange('login')}
                >
                  Sign In
                </button>
                <button
                  className={`btn ${currentTab === 'register' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                  onClick={() => onTabChange('register')}
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {isPasswordModalOpen && (
        <ChangePasswordModal
          isOpen={isPasswordModalOpen}
          onClose={() => setIsPasswordModalOpen(false)}
        />
      )}
    </>
  );
};
