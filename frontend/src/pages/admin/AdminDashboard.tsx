import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { AdminStats, User, Store } from '../../types/index.js';
import { StarRating } from '../../components/StarRating.js';
import { AddUserModal } from '../../components/AddUserModal.js';
import { AddStoreModal } from '../../components/AddStoreModal.js';
import {
  Users,
  Store as StoreIcon,
  Star,
  TrendingUp,
  UserPlus,
  PlusCircle,
  ShieldCheck,
  Award,
  ArrowUpRight,
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [storeOwners, setStoreOwners] = useState<User[]>([]);
  const [stores, setStores] = useState<Array<{ id: string; name: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddStoreOpen, setIsAddStoreOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const [statsRes, usersRes, storesRes] = await Promise.all([
        api.get<{ success: boolean; stats: AdminStats }>('/admin/stats'),
        api.get<{ success: boolean; users: User[] }>('/admin/users?role=STORE_OWNER'),
        api.get<{ success: boolean; stores: Store[] }>('/admin/stores'),
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (usersRes.success) setStoreOwners(usersRes.users);
      if (storesRes.success) setStores(storesRes.stores);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-secondary)' }}>
        <div style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Loading Admin Analytics...</div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header with Quick Actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '2rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>Administrator Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            High-level platform oversight, key metrics, and user/store controls
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={() => setIsAddStoreOpen(true)}>
            <PlusCircle size={16} /> Add Store
          </button>
          <button className="btn btn-primary" onClick={() => setIsAddUserOpen(true)}>
            <UserPlus size={16} /> Add User
          </button>
        </div>
      </div>

      {/* 3 Core Metric Cards required by challenge specification */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
            <Users size={26} />
          </div>
          <div>
            <div className="stat-value">{stats?.totalUsers ?? 0}</div>
            <div className="stat-label">Total Users</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              {stats?.usersByRole.USER ?? 0} Users • {stats?.usersByRole.STORE_OWNER ?? 0} Owners • {stats?.usersByRole.ADMIN ?? 0} Admins
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee' }}>
            <StoreIcon size={26} />
          </div>
          <div>
            <div className="stat-value">{stats?.totalStores ?? 0}</div>
            <div className="stat-label">Total Stores</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Active on rating registry
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
            <Star size={26} fill="#fbbf24" />
          </div>
          <div>
            <div className="stat-value">{stats?.totalRatings ?? 0}</div>
            <div className="stat-label">Submitted Ratings</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Avg Score: {stats?.averageOverallRating ? `${stats.averageOverallRating} / 5.0` : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Section: Quick Management & Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Navigation / Registry quick links */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={18} color="#818cf8" /> Platform Registries
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div
              onClick={() => onNavigate('admin-stores')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.03)',
                cursor: 'pointer',
                border: '1px solid var(--border-subtle)',
                transition: 'all 0.2s ease',
              }}
              className="glass-card-hover"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <StoreIcon size={20} color="#22d3ee" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>Store Management Registry</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>View, search, filter and add stores</div>
                </div>
              </div>
              <ArrowUpRight size={18} color="var(--text-muted)" />
            </div>

            <div
              onClick={() => onNavigate('admin-users')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.03)',
                cursor: 'pointer',
                border: '1px solid var(--border-subtle)',
                transition: 'all 0.2s ease',
              }}
              className="glass-card-hover"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Users size={20} color="#c084fc" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>User Directory & Roles</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Manage admins, normal users & store owners</div>
                </div>
              </div>
              <ArrowUpRight size={18} color="var(--text-muted)" />
            </div>
          </div>
        </div>

        {/* Recent Ratings Activity */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={18} color="#fbbf24" /> Recent Customer Ratings
          </h3>
          {stats?.recentRatings && stats.recentRatings.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {stats.recentRatings.map((r) => (
                <div
                  key={r.id}
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{r.store.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Rated by {r.user.name} ({r.user.email})
                    </div>
                  </div>
                  <StarRating rating={r.rating} size="sm" showScore scoreDecimals={0} />
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No recent ratings recorded yet.</div>
          )}
        </div>
      </div>

      {isAddUserOpen && (
        <AddUserModal
          isOpen={isAddUserOpen}
          onClose={() => setIsAddUserOpen(false)}
          onSuccess={fetchDashboardData}
          stores={stores}
        />
      )}

      {isAddStoreOpen && (
        <AddStoreModal
          isOpen={isAddStoreOpen}
          onClose={() => setIsAddStoreOpen(false)}
          onSuccess={fetchDashboardData}
          storeOwners={storeOwners}
        />
      )}
    </div>
  );
};
