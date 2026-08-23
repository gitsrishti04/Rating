import React, { useState } from 'react';
import { Modal } from './Modal.js';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.js';
import { User } from '../types/index.js';

interface AddStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  storeOwners?: User[];
}

export const AddStoreModal: React.FC<AddStoreModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  storeOwners = [],
}) => {
  const toast = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [ownerId, setOwnerId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isNameValid = name.trim().length > 0 && name.trim().length <= 100;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isAddressValid = address.trim().length > 0 && address.trim().length <= 400;
  const isFormValid = isNameValid && isEmailValid && isAddressValid;

  const resetForm = () => {
    setName('');
    setEmail('');
    setAddress('');
    setOwnerId('');
    setFieldErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    if (!isFormValid) {
      toast.error('Validation Error', 'Please satisfy all store fields correctly');
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post('/admin/stores', {
        name: name.trim(),
        email: email.trim(),
        address: address.trim(),
        ownerId: ownerId || undefined,
      });

      toast.success('Store Added', `Store "${name}" was created successfully`);
      resetForm();
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Failed to add store:', err);
      if (err.errors) {
        setFieldErrors(err.errors);
      }
      toast.error('Failed to Add Store', err.message || 'Error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Store to Platform"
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
            {isSubmitting ? 'Adding...' : 'Add Store'}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="storeName">
            Store Name
          </label>
          <input
            id="storeName"
            type="text"
            className={`form-input ${fieldErrors.name ? 'error' : ''}`}
            placeholder="e.g. Apex Hardware & Tech Supplies"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            required
          />
          {fieldErrors.name && <span className="form-error">{fieldErrors.name}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="storeEmail">
            Store Contact Email
          </label>
          <input
            id="storeEmail"
            type="email"
            className={`form-input ${fieldErrors.email ? 'error' : ''}`}
            placeholder="store@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="storeAddress">
            Physical Address <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({address.length}/400 max)</span>
          </label>
          <textarea
            id="storeAddress"
            className={`form-textarea ${fieldErrors.address ? 'error' : ''}`}
            placeholder="123 Main Street, Suite 400, City, State, ZIP"
            value={address}
            maxLength={400}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
          {fieldErrors.address && <span className="form-error">{fieldErrors.address}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="storeOwner">
            Assign Store Owner (Optional)
          </label>
          <select
            id="storeOwner"
            className="form-select"
            value={ownerId}
            onChange={(e) => setOwnerId(e.target.value)}
          >
            <option value="">-- No Owner Assigned (Unmanaged) --</option>
            {storeOwners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </select>
        </div>
      </form>
    </Modal>
  );
};
