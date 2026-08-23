import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useToast } from '../../context/ToastContext.js';
import { Lock, Mail, Star, Shield, Store, UserCheck, ArrowRight } from 'lucide-react';

interface LoginProps {
  onNavigate: (tab: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onNavigate }) => {
  const { login } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage('Please provide both email and password');
      return;
    }

    try {
      setIsLoading(true);
      const user = await login(email.trim(), password);
      toast.success('Welcome Back', `Logged in as ${user.name}`);

      if (user.role === 'ADMIN') {
        onNavigate('admin-dashboard');
      } else if (user.role === 'STORE_OWNER') {
        onNavigate('owner-dashboard');
      } else {
        onNavigate('user-stores');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      const msg = err.message || 'Invalid email or password';
      setErrorMessage(msg);
      toast.error('Login Failed', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMessage(null);
  };

  return (
    <div style={{ maxWidth: '460px', margin: '2rem auto' }}>
      <div className="glass-card animate-fade-in" style={{ padding: '2.25rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            className="brand-icon"
            style={{ width: '48px', height: '48px', margin: '0 auto 1rem', borderRadius: '14px' }}
          >
            <Star size={26} fill="#ffffff" />
          </div>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '0.35rem' }}>Welcome Back</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Single login portal for Administrators, Store Owners & Users
          </p>
        </div>

        {/* Quick Demo Logins for easy testing */}
        <div className="demo-preset-bar">
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#a5b4fc', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            ⚡ 1-Click Quick Demo Accounts
          </div>
          <div className="demo-buttons-row">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleQuickFill('admin@storehub.com', 'Admin@12345')}
              style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
            >
              <Shield size={12} color="#c084fc" /> Admin
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleQuickFill('owner.tech@storehub.com', 'Owner@12345')}
              style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
            >
              <Store size={12} color="#34d399" /> Store Owner
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleQuickFill('alice.smith@example.com', 'User@12345')}
              style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
            >
              <UserCheck size={12} color="#60a5fa" /> Normal User
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--danger-bg)',
              color: '#fca5a5',
              fontSize: '0.85rem',
              marginBottom: '1.25rem',
              border: '1px solid rgba(239, 68, 68, 0.3)',
            }}
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="loginEmail">
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="loginEmail"
                type="email"
                className="form-input"
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="loginPassword">
              Password
            </label>
            <input
              id="loginPassword"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isLoading}
            style={{ width: '100%', marginTop: '0.75rem', padding: '0.85rem' }}
          >
            {isLoading ? 'Signing In...' : 'Sign In'} <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Don't have an account yet?{' '}
          <button
            type="button"
            onClick={() => onNavigate('register')}
            style={{
              background: 'none',
              border: 'none',
              color: '#818cf8',
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Register as Normal User
          </button>
        </div>
      </div>
    </div>
  );
};
