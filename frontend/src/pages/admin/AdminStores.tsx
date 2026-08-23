import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { Store, User } from '../../types/index.js';
import { StarRating } from '../../components/StarRating.js';
import { SortableHeader } from '../../components/SortableHeader.js';
import { AddStoreModal } from '../../components/AddStoreModal.js';
import { Search, PlusCircle, Store as StoreIcon, RefreshCw, Mail, MapPin } from 'lucide-react';

export const AdminStores: React.FC = () => {
  const [stores, setStores] = useState<Store[]>([]);
  const [storeOwners, setStoreOwners] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchStores = async () => {
    try {
      setIsLoading(true);
      const queryParams = new URLSearchParams({
        search: search.trim(),
        sortBy,
        sortOrder,
      });

      const [storesRes, ownersRes] = await Promise.all([
        api.get<{ success: boolean; stores: Store[] }>(`/admin/stores?${queryParams.toString()}`),
        api.get<{ success: boolean; users: User[] }>('/admin/users?role=STORE_OWNER'),
      ]);

      if (storesRes.success) setStores(storesRes.stores);
      if (ownersRes.success) setStoreOwners(ownersRes.users);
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

  return (
    <div className="animate-fade-in">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>Registered Stores</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Store directory with overall ratings, contact information, and owner management
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setIsAddModalOpen(true)}>
          <PlusCircle size={16} /> Add New Store
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div className="search-input-group">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search stores by Name, Email, or Address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={fetchStores} title="Refresh stores">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Stores Table */}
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
                label="Email"
                field="email"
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
                field="rating"
                currentSortBy={sortBy}
                currentSortOrder={sortOrder}
                onSort={handleSort}
              />
              <th>Owner Assigned</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  Loading registered stores...
                </td>
              </tr>
            ) : stores.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  No stores found matching your criteria.
                </td>
              </tr>
            ) : (
              stores.map((store) => (
                <tr key={store.id}>
                  <td style={{ fontWeight: 600, color: '#ffffff' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <StoreIcon size={16} color="#818cf8" />
                      <span>{store.name}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {store.email}
                    </span>
                  </td>
                  <td style={{ maxWidth: '280px', whiteSpace: 'normal' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {store.address}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <StarRating rating={store.overallRating || 0} size="sm" showScore scoreDecimals={1} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        ({store.totalRatings || 0} reviews)
                      </span>
                    </div>
                  </td>
                  <td>
                    {store.ownerName && store.ownerName !== 'Unassigned' ? (
                      <span className="badge badge-owner">{store.ownerName}</span>
                    ) : (
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>
                        Unassigned
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isAddModalOpen && (
        <AddStoreModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={fetchStores}
          storeOwners={storeOwners}
        />
      )}
    </div>
  );
};
