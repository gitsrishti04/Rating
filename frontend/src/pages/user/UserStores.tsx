import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { Store } from '../../types/index.js';
import { StarRating } from '../../components/StarRating.js';
import { SortableHeader } from '../../components/SortableHeader.js';
import { RatingModal } from '../../components/RatingModal.js';
import { useAuth } from '../../context/AuthContext.js';
import { Search, Star, Edit3, Plus, MapPin, Store as StoreIcon, RefreshCw, CheckCircle2 } from 'lucide-react';

export const UserStores: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [stores, setStores] = useState<Store[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isLoading, setIsLoading] = useState(true);

  // Rating modal state
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);

  const fetchStores = async () => {
    try {
      setIsLoading(true);
      const queryParams = new URLSearchParams({
        search: search.trim(),
        sortBy,
        sortOrder,
      });

      const res = await api.get<{ success: boolean; stores: Store[] }>(`/stores?${queryParams.toString()}`);
      if (res.success) {
        setStores(res.stores);
      }
    } catch (err) {
      console.error('Failed to fetch stores:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStores();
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

  const handleOpenRating = (store: Store) => {
    setSelectedStore(store);
    setIsRatingModalOpen(true);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>Registered Store Directory</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Browse verified stores, view community ratings, and share or update your personal experience
        </p>
      </div>

      {/* Search and Filters */}
      <div className="filter-bar">
        <div className="search-input-group">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search stores by Name or Physical Address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button className="btn btn-secondary btn-sm" onClick={fetchStores} title="Refresh directory">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Stores Table as specified in challenge requirements */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <SortableHeader
                label="Store Name"
                field="name"
                currentSortBy={sortBy}
                currentSortOrder={sortOrder}
                onSort={handleSort}
              />
              <SortableHeader
                label="Address"
                field="address"
                currentSortBy={sortBy}
                currentSortOrder={sortOrder}
                onSort={handleSort}
              />
              <SortableHeader
                label="Overall Rating"
                field="overallRating"
                currentSortBy={sortBy}
                currentSortOrder={sortOrder}
                onSort={handleSort}
              />
              <th>Your Submitted Rating</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
                  Loading stores...
                </td>
              </tr>
            ) : stores.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
                  No stores match your search for "{search}".
                </td>
              </tr>
            ) : (
              stores.map((store) => {
                const hasUserRated = store.userRating !== null && store.userRating !== undefined;

                return (
                  <tr key={store.id}>
                    <td style={{ fontWeight: 600, color: '#ffffff' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(99, 102, 241, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#818cf8',
                          }}
                        >
                          <StoreIcon size={18} />
                        </div>
                        <div>
                          <div>{store.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {store.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ maxWidth: '300px', whiteSpace: 'normal' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem' }}>
                        <MapPin size={15} color="var(--text-muted)" style={{ marginTop: '2px', flexShrink: 0 }} />
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                          {store.address}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <StarRating rating={store.overallRating} size="sm" showScore scoreDecimals={1} />
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          ({store.totalRatings} {store.totalRatings === 1 ? 'rating' : 'ratings'})
                        </span>
                      </div>
                    </td>
                    <td>
                      {hasUserRated ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span
                            className="badge badge-success"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                          >
                            <CheckCircle2 size={12} /> Rated {store.userRating}★
                          </span>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Not rated yet
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {isAuthenticated ? (
                        hasUserRated ? (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenRating(store)}
                            title="Modify your submitted rating"
                          >
                            <Edit3 size={14} color="#818cf8" /> Modify Rating
                          </button>
                        ) : (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleOpenRating(store)}
                            title="Submit a rating for this store"
                          >
                            <Star size={14} fill="#ffffff" /> Submit Rating
                          </button>
                        )
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Sign in to rate
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {isRatingModalOpen && (
        <RatingModal
          isOpen={isRatingModalOpen}
          onClose={() => setIsRatingModalOpen(false)}
          store={selectedStore}
          onRatingSuccess={fetchStores}
        />
      )}
    </div>
  );
};
