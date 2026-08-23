import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import { RatingRecord, Store } from '../../types/index.js';
import { StarRating } from '../../components/StarRating.js';
import { RatingModal } from '../../components/RatingModal.js';
import { Award, Edit3, Store as StoreIcon, MapPin, Calendar } from 'lucide-react';

export const MyRatings: React.FC = () => {
  const [ratings, setRatings] = useState<RatingRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);

  const fetchMyRatings = async () => {
    try {
      setIsLoading(true);
      const res = await api.get<{ success: boolean; ratings: RatingRecord[] }>('/ratings/my-ratings');
      if (res.success) {
        setRatings(res.ratings);
      }
    } catch (err) {
      console.error('Failed to load my ratings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRatings();
  }, []);

  const handleEditRating = (r: RatingRecord) => {
    setSelectedStore({
      id: r.storeId,
      name: r.storeName,
      email: '',
      address: r.storeAddress,
      overallRating: r.rating,
      totalRatings: 1,
      userRating: r.rating,
      userComment: r.comment,
      createdAt: r.createdAt,
    });
    setIsRatingModalOpen(true);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Award size={26} color="#fbbf24" /> My Submitted Ratings
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          Review and update ratings and comments you have previously provided to stores
        </p>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          Loading your ratings...
        </div>
      ) : ratings.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
          <StoreIcon size={40} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>No Ratings Submitted Yet</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto' }}>
            Explore the store directory and submit 1 to 5 star ratings for stores you have visited!
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
          {ratings.map((item) => (
            <div key={item.id} className="glass-card glass-card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '1.15rem' }}>{item.storeName}</h3>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleEditRating(item)}
                    title="Modify rating"
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1rem' }}>
                  <MapPin size={14} color="var(--text-muted)" />
                  <span>{item.storeAddress}</span>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                    YOUR SCORE
                  </div>
                  <StarRating rating={item.rating} size="md" showScore scoreDecimals={0} />
                </div>

                {item.comment && (
                  <div
                    style={{
                      background: 'rgba(15, 23, 42, 0.5)',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.85rem',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                      fontStyle: 'italic',
                      marginBottom: '1rem',
                    }}
                  >
                    "{item.comment}"
                  </div>
                )}
              </div>

              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                <Calendar size={13} /> Updated on {new Date(item.updatedAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {isRatingModalOpen && (
        <RatingModal
          isOpen={isRatingModalOpen}
          onClose={() => setIsRatingModalOpen(false)}
          store={selectedStore}
          onRatingSuccess={fetchMyRatings}
        />
      )}
    </div>
  );
};
