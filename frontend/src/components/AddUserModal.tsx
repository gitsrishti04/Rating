import React, { useState } from 'react';
import { Modal } from './Modal.js';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.js';
import { Role } from '../types/index.js';
import { Check, X as XIcon, UserPlus } from 'lucide-react';

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  stores?: Array<{ id: string; name: string }>;
}

export const AddUserModal: React.FC<AddUserModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  stores = [],
}) => {
  const toast = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState<Role>('USER');
  const [storeId, setStoreId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Validations
  const isNameValid = name.trim().length >= 20 && name.trim().length <= 60;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isAddressValid = address.trim().length > 0 && address.trim().length <= 400;
  const isPasswordLength = password.length >= 8 && password.length <= 16;
  const hasUppercase = /[A-Z]/.test(password);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(password);
  const isPasswordValid = isPasswordLength && hasUppercase && hasSpecialChar;

  const isFormValid = isNameValid && isEmailValid && isAddressValid && isPasswordValid;

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setAddress('');
    setRole('USER');
    setStoreId('');
    setFieldErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    if (!isFormValid) {
      toast.error('Validation Error', 'Please satisfy all input field requirements');
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post('/admin/users', {
        name: name.trim(),
        email: email.trim(),
        password,
        address: address.trim(),
        role,
        storeId: role === 'STORE_OWNER' && storeId ? storeId : undefined,
      });

      toast.success('User Created', `Added ${role.replace('_', ' ')}: ${name}`);
      resetForm();
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Failed to create user:', err);
      if (err.errors) {
        setFieldErrors(err.errors);
      }
      toast.error('Failed to Create User', err.message || 'Error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New User to System"
      maxWidth="620px"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={!isFormValid || isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create User'}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="newRole">
            Role Selection
          </label>
          <select
            id="newRole"
            className="form-select"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            <option value="USER">Normal User</option>
            <option value="ADMIN">System Administrator</option>
            <option value="STORE_OWNER">Store Owner</option>
          </select>
        </div>

        {role === 'STORE_OWNER' && stores.length > 0 && (
          <div className="form-group">
            <label className="form-label" htmlFor="linkStore">
              Assign Store (Optional)
            </label>
            <select
              id="linkStore"
              className="form-select"
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
            >
              <option value="">-- No store immediately assigned --</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="newName">
            Full Name <span style={{ fontSize: '0.75rem', color: isNameValid ? '#34d399' : 'var(--text-muted)' }}>
              ({name.length}/20-60 chars)
            </span>
          </label>
          <input
            id="newName"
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
              Name must be between 20 and 60 characters long ({name.length} chars entered)
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="newEmail">
            Email Address
          </label>
          <input
            id="newEmail"
            type="email"
            className={`form-input ${fieldErrors.email ? 'error' : ''}`}
            placeholder="user@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="newPassword">
            Password (8-16 characters)
          </label>
          <input
            id="newPassword"
            type="password"
            className={`form-input ${fieldErrors.password ? 'error' : ''}`}
            placeholder="e.g. Secure@Pass123"
            value={password}
            maxLength={16}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {fieldErrors.password && <span className="form-error">{fieldErrors.password}</span>}

          <div className="validation-checklist">
            <div className={`validation-rule ${isPasswordLength ? 'valid' : 'invalid'}`}>
              {isPasswordLength ? <Check size={14} /> : <XIcon size={14} />}
              <span>8 to 16 characters in length</span>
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

        <div className="form-group">
          <label className="form-label" htmlFor="newAddress">
            Address <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({address.length}/400 max)</span>
          </label>
          <textarea
            id="newAddress"
            className={`form-textarea ${fieldErrors.address ? 'error' : ''}`}
            placeholder="Enter physical address (up to 400 characters)"
            value={address}
            maxLength={400}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
          {fieldErrors.address && <span className="form-error">{fieldErrors.address}</span>}
        </div>
      </form>
    </Modal>
  );
};
