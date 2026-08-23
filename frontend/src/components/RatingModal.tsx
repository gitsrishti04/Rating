import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Modal } from './Modal.js';
import { StarRating } from './StarRating.js';
import { Store } from '../types/index.js';
import { api } from '../services/api.js';
import { useToast } from '../context/ToastContext.js';
import { Star, MessageSquare } from 'lucide-react';

interface RatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  store: Store | null;
  onRatingSuccess: () => void;
}

export const RatingModal: React.FC<RatingModalProps> = ({
  isOpen,
  onClose,
  store,
  onRatingSuccess,
}) => {
  const toast = useToast();
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const isEditing = Boolean(store?.userRating);

  useEffect(() => {
    if (store) {
      setRating(store.userRating || 5);
      setComment(store.userComment || '');
    }
  }, [store]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store) return;

    if (rating < 1 || rating > 5) {
      toast.error('Invalid Rating', 'Please select between 1 and 5 stars');
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post('/ratings/submit', {
        storeId: store.id,
        rating,
        comment: comment.trim() || undefined,
      });

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
      });

      toast.success(
        isEditing ? 'Rating Updated' : 'Rating Submitted',
        `Your rating for "${store.name}" was saved successfully!`
      );
      onRatingSuccess();
      onClose();
    } catch (err: any) {
      console.error('Submit rating failed:', err);
      toast.error('Submission Failed', err.message || 'Could not submit rating');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!store) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Modify Rating for ${store.name}` : `Rate ${store.name}`}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : isEditing ? 'Update Rating' : 'Submit Rating'}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <div style={{ textAlign: 'center', margin: '1rem 0 1.5rem' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
            How was your experience with <strong>{store.name}</strong>?
          </p>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <StarRating rating={rating} size="lg" interactive onChange={setRating} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="ratingComment">
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <MessageSquare size={14} /> Optional Feedback / Comment
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {comment.length}/500
            </span>
          </label>
          <textarea
            id="ratingComment"
            className="form-textarea"
            placeholder="Share your thoughts about this store's service, products, or staff..."
            value={comment}
            maxLength={500}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
};
