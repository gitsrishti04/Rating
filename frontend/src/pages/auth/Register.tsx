import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useToast } from '../../context/ToastContext.js';
import { Check, X as XIcon, UserPlus, ArrowRight } from 'lucide-react';

interface RegisterProps {
  onNavigate: (tab: string) => void;
}

export const Register: React.FC<RegisterProps> = ({ onNavigate }) => {
  const { register } = useAuth();
  const toast = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Strict Validation logic from challenge specification:
  // Name: Min 20 characters, Max 60 characters
  const isNameValid = name.trim().length >= 20 && name.trim().length <= 60;

  // Email: standard validation
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  // Password: 8-16 characters, >=1 uppercase, >=1 special character
  const isPasswordLength = password.length >= 8 && password.length <= 16;
  const hasUppercase = /[A-Z]/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(password);
  const isPasswordValid = isPasswordLength && hasUppercase && hasSpecialChar;

  // Address: Max 400 characters
  const isAddressValid = address.trim().length > 0 && address.trim().length <= 400;

  const isFormValid = isNameValid && isEmailValid && isPasswordValid && isAddressValid;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    if (!isFormValid) {
      toast.error('Validation Error', 'Please satisfy all registration requirements');
      return;
    }

    try {
      setIsLoading(true);
      const user = await register(name.trim(), email.trim(), password, address.trim());
      toast.success('Registration Successful', `Welcome to StoreRate Hub, ${user.name}!`);
      onNavigate('user-stores');
    } catch (err: any) {
      console.error('Registration error:', err);
      if (err.errors) {
        setFieldErrors(err.errors);
      }
      toast.error('Registration Failed', err.message || 'Error occurred during registration');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '540px', margin: '2rem auto' }}>
      <div className="glass-card animate-fade-in" style={{ padding: '2.25rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '0.35rem' }}>Create User Account</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Register as a normal user to discover and review stores
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Name Field */}
          <div className="form-group">
            <label className="form-label" htmlFor="regName">
              <span>Full Name</span>
              <span
                style={{
                  fontSize: '0.75rem',
                  color: isNameValid ? '#34d399' : name.length > 0 ? '#f87171' : 'var(--text-muted)',
                }}
              >
                {name.length}/20-60 characters
              </span>
            </label>
            <input
              id="regName"
              type="text"
              className={`form-input ${fieldErrors.name ? 'error' : ''}`}
              placeholder="e.g. Jonathan Alexander Higgins"
              value={name}
              maxLength={60}
              onChange={(e) => setName(e.target.value)}
              required
            />
            {fieldErrors.name && <span className="form-error">{fieldErrors.name}</span>}
            {name.length > 0 && !isNameValid && (
              <span className="form-help" style={{ color: '#f87171' }}>
                Name must be between 20 and 60 characters ({name.length} characters entered)
              </span>
            )}
          </div>

          {/* Email Field */}
          <div className="form-group">
            <label className="form-label" htmlFor="regEmail">
              Email Address
            </label>
            <input
              id="regEmail"
              type="email"
              className={`form-input ${fieldErrors.email ? 'error' : ''}`}
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
          </div>

          {/* Password Field with strict validation checklist */}
          <div className="form-group">
            <label className="form-label" htmlFor="regPassword">
              <span>Password</span>
              <span style={{ fontSize: '0.75rem', color: isPasswordLength ? '#34d399' : 'var(--text-muted)' }}>
                {password.length}/8-16 characters
              </span>
            </label>
            <input
              id="regPassword"
              type="password"
              className={`form-input ${fieldErrors.password ? 'error' : ''}`}
              placeholder="••••••••••••"
              value={password}
              maxLength={16}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {fieldErrors.password && <span className="form-error">{fieldErrors.password}</span>}

            <div className="validation-checklist">
              <div className={`validation-rule ${isPasswordLength ? 'valid' : 'invalid'}`}>
                {isPasswordLength ? <Check size={14} /> : <XIcon size={14} />}
                <span>8 to 16 characters</span>
              </div>
              <div className={`validation-rule ${hasUppercase ? 'valid' : 'invalid'}`}>
                {hasUppercase ? <Check size={14} /> : <XIcon size={14} />}
                <span>At least one uppercase letter (A-Z)</span>
              </div>
              <div className={`validation-rule ${hasSpecialChar ? 'valid' : 'invalid'}`}>
                {hasSpecialChar ? <Check size={14} /> : <XIcon size={14} />}
                <span>At least one special character (!@#$%^&*)</span>
              </div>
            </div>
          </div>

          {/* Address Field */}
          <div className="form-group">
            <label className="form-label" htmlFor="regAddress">
              <span>Physical Address</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {address.length}/400 max
              </span>
            </label>
            <textarea
              id="regAddress"
              className={`form-textarea ${fieldErrors.address ? 'error' : ''}`}
              placeholder="Enter your street address, city, state, ZIP..."
              value={address}
              maxLength={400}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
            {fieldErrors.address && <span className="form-error">{fieldErrors.address}</span>}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={!isFormValid || isLoading}
            style={{ width: '100%', marginTop: '0.75rem', padding: '0.85rem' }}
          >
            {isLoading ? 'Creating Account...' : 'Complete Registration'} <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            style={{
              background: 'none',
              border: 'none',
              color: '#818cf8',
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Sign In here
          </button>
        </div>
      </div>
    </div>
  );
};
