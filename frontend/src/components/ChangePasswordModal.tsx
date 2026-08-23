import React, { useState } from 'react';
import { Modal } from './Modal.js';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import { Check, X as XIcon, Lock } from 'lucide-react';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ isOpen, onClose }) => {
  const { updatePassword } = useAuth();
  const toast = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Validation criteria helpers
  const isLengthValid = newPassword.length >= 8 && newPassword.length <= 16;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(newPassword);
  const isFormValid = isLengthValid && hasUppercase && hasSpecialChar && newPassword === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!currentPassword) {
      setErrorMsg('Please enter your current password');
      return;
    }

    if (!isLengthValid || !hasUppercase || !hasSpecialChar) {
      setErrorMsg('New password does not meet the security criteria');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match');
      return;
    }

    try {
      setIsSubmitting(true);
      await updatePassword(currentPassword, newPassword);
      toast.success('Password Updated', 'Your password has been changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onClose();
    } catch (err: any) {
      console.error('Password update failed:', err);
      const msg = err.errors?.currentPassword || err.message || 'Failed to update password';
      setErrorMsg(msg);
      toast.error('Update Failed', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Password"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={!isFormValid || !currentPassword || isSubmitting}
          >
            {isSubmitting ? 'Updating...' : 'Change Password'}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        {errorMsg && (
          <div
            style={{
              padding: '0.75rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--danger-bg)',
              color: '#fca5a5',
              fontSize: '0.85rem',
              marginBottom: '1rem',
              border: '1px solid rgba(239, 68, 68, 0.3)',
            }}
          >
            {errorMsg}
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="currentPassword">
            Current Password
          </label>
          <input
            id="currentPassword"
            type="password"
            className="form-input"
            placeholder="Enter your current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="newPassword">
            New Password
          </label>
          <input
            id="newPassword"
            type="password"
            className="form-input"
            placeholder="Enter new password (8-16 characters)"
            value={newPassword}
            maxLength={16}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          <div className="validation-checklist">
            <div className={`validation-rule ${isLengthValid ? 'valid' : 'invalid'}`}>
              {isLengthValid ? <Check size={14} /> : <XIcon size={14} />}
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
          <label className="form-label" htmlFor="confirmPassword">
            Confirm New Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            className="form-input"
            placeholder="Re-type your new password"
            value={confirmPassword}
            maxLength={16}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          {confirmPassword && newPassword !== confirmPassword && (
            <span className="form-error">Passwords do not match</span>
          )}
        </div>
      </form>
    </Modal>
  );
};
