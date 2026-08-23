import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { OwnerDashboardData } from '../../types/index.js';
import { StarRating } from '../../components/StarRating.js';
import { SortableHeader } from '../../components/SortableHeader.js';
import {
  Store as StoreIcon,
  Star,
  Users,
  Search,
  RefreshCw,
  MapPin,
  Mail,
  Calendar,
  MessageSquare,
} from 'lucide-react';

export const OwnerDashboard: React.FC = () => {
  const [data, setData] = useState<OwnerDashboardData | null>(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isLoading, setIsLoading] = useState(true);

  const fetchOwnerData = async () => {
    try {
      setIsLoading(true);
      const queryParams = new URLSearchParams({
        search: search.trim(),
        sortBy,
        sortOrder,
      });

      const res = await api.get<OwnerDashboardData & { success: boolean }>(
        `/owner/dashboard?${queryParams.toString()}`
      );
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error('Failed to fetch owner dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOwnerData();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, sortBy, sortOrder]);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  if (isLoading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-secondary)' }}>
        Loading Store Owner Analytics...
      </div>
    );
  }

  if (!data?.hasStore || !data?.store) {
    return (
      <div className="glass-card animate-fade-in" style={{ textAlign: 'center', padding: '3.5rem 2rem' }}>
        <StoreIcon size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>No Store Assigned</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto' }}>
          Your Store Owner account has not been linked to a store yet. Please contact a system administrator to link your store.
        </p>
      </div>
    );
  }

  const { store, stats, ratings } = data;

  return (
    <div className="animate-fade-in">
      {/* Store Overview Banner */}
      <div
        className="glass-card"
        style={{
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(17, 24, 39, 0.8) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <span className="badge badge-owner">Store Owner Portal</span>
          </div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.4rem' }}>{store.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.875rem', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Mail size={15} color="var(--text-muted)" /> {store.email}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <MapPin size={15} color="var(--text-muted)" /> {store.address}
            </span>
          </div>
        </div>

        <button className="btn btn-secondary btn-sm" onClick={fetchOwnerData}>
          <RefreshCw size={14} /> Refresh Data
        </button>
      </div>

      {/* Analytics & Rating Breakdown Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Average Rating Card */}
        <div className="stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            Store Overall Average Rating
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '2.75rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: '#fbbf24' }}>
              {stats.averageRating ? stats.averageRating.toFixed(2) : '0.0'}
            </span>
            <span style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>/ 5.0</span>
          </div>
          <StarRating rating={stats.averageRating} size="lg" />
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Based on {stats.totalRatings} total customer reviews
          </div>
        </div>

        {/* Rating Breakdown Distribution */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
            Rating Distribution
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = stats.distribution[stars] || 0;
              const percent = stats.totalRatings > 0 ? (count / stats.totalRatings) * 100 : 0;

              return (
                <div key={stars} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                  <span style={{ width: '32px', color: 'var(--text-secondary)' }}>{stars}★</span>
                  <div
                    style={{
                      flex: 1,
                      height: '8px',
                      background: 'rgba(255,255,255,0.06)',
                      borderRadius: '999px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${percent}%`,
                        height: '100%',
                        background: stars >= 4 ? '#10b981' : stars === 3 ? '#fbbf24' : '#ef4444',
                        borderRadius: '999px',
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                  <span style={{ width: '45px', textAlign: 'right', color: 'var(--text-muted)' }}>
                    {count} ({percent.toFixed(0)}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Customer Ratings Table required by challenge */}
      <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', marginBottom: '0.2rem' }}>Customer Ratings for Your Store</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            List of users who have submitted ratings and feedback for {store.name}
          </p>
        </div>

        <div className="search-input-group" style={{ maxWidth: '320px' }}>
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search raters by Name, Email or Comment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <SortableHeader
                label="Customer Name"
                field="userName"
                currentSortBy={sortBy}
                currentSortOrder={sortOrder}
                onSort={handleSort}
              />
              <SortableHeader
                label="Customer Email"
                field="userEmail"
                currentSortBy={sortBy}
                currentSortOrder={sortOrder}
                onSort={handleSort}
              />
              <SortableHeader
                label="Rating Score"
                field="rating"
                currentSortBy={sortBy}
                currentSortOrder={sortOrder}
                onSort={handleSort}
              />
              <th>Feedback / Comment</th>
              <SortableHeader
                label="Date Submitted"
                field="createdAt"
                currentSortBy={sortBy}
                currentSortOrder={sortOrder}
                onSort={handleSort}
              />
            </tr>
          </thead>
          <tbody>
            {ratings.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
                  No customer ratings recorded yet.
                </td>
              </tr>
            ) : (
              ratings.map((r) => (
                <tr key={r.ratingId}>
                  <td style={{ fontWeight: 600, color: '#ffffff' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: 'rgba(16, 185, 129, 0.2)',
                          color: '#34d399',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                        }}
                      >
                        {r.userName.charAt(0).toUpperCase()}
                      </div>
                      <span>{r.userName}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {r.userEmail}
                    </span>
                  </td>
                  <td>
                    <StarRating rating={r.rating} size="sm" showScore scoreDecimals={0} />
                  </td>
                  <td style={{ maxWidth: '300px', whiteSpace: 'normal' }}>
                    {r.comment ? (
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
                        "{r.comment}"
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No comment provided</span>
                    )}
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Calendar size={13} color="var(--text-muted)" />
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
