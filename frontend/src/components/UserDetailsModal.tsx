import React from 'react';
import { Modal } from './Modal.js';
import { User } from '../types/index.js';
import { StarRating } from './StarRating.js';
import { User as UserIcon, Mail, MapPin, Shield, Store, Calendar, Star } from 'lucide-react';

interface UserDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
}

export const UserDetailsModal: React.FC<UserDetailsModalProps> = ({ isOpen, onClose, user }) => {
  if (!user) return null;

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <span className="badge badge-admin">Administrator</span>;
      case 'STORE_OWNER':
        return <span className="badge badge-owner">Store Owner</span>;
      default:
        return <span className="badge badge-user">Normal User</span>;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="User Profile Details"
      footer={
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'var(--accent-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontSize: '1.4rem',
              fontWeight: '700',
            }}
          >
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h4 style={{ fontSize: '1.1rem', marginBottom: '0.2rem' }}>{user.name}</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {getRoleBadge(user.role)}
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Joined {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Mail size={16} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Email</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{user.email}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <MapPin size={16} color="var(--text-muted)" style={{ marginTop: '3px' }} />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Address</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{user.address}</div>
            </div>
          </div>

          {user.role === 'STORE_OWNER' && (
            <div
              style={{
                marginTop: '0.75rem',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#34d399', fontWeight: 600 }}>
                <Store size={18} /> Store Owner Rating
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Store: <strong>{user.storeName || 'Assigned Store'}</strong>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <StarRating rating={user.storeRating || 0} size="sm" showScore scoreDecimals={1} />
                </div>
              </div>
            </div>
          )}

          {user.role === 'USER' && (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Ratings Submitted on Platform: <strong>{user.ratingsSubmittedCount ?? 0}</strong>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
