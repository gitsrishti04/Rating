import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
  showScore?: boolean;
  scoreDecimals?: number;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  maxRating = 5,
  size = 'md',
  interactive = false,
  onChange,
  showScore = false,
  scoreDecimals = 1,
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const starSizes = {
    sm: 14,
    md: 18,
    lg: 26,
  };

  const currentVal = hoverRating !== null ? hoverRating : rating;

  const getLabel = (val: number): string => {
    switch (val) {
      case 1:
        return 'Terrible';
      case 2:
        return 'Poor';
      case 3:
        return 'Average';
      case 4:
        return 'Very Good';
      case 5:
        return 'Excellent!';
      default:
        return '';
    }
  };

  return (
    <div className="star-rating-container" role="radiogroup" aria-label="Star Rating">
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: size === 'lg' ? '6px' : '3px' }}>
        {Array.from({ length: maxRating }, (_, index) => {
          const starValue = index + 1;
          const isFilled = starValue <= currentVal;

          return (
            <button
              key={starValue}
              type="button"
              className={`star-btn ${isFilled ? 'filled' : ''} ${
                interactive ? 'interactive' : ''
              } ${hoverRating && starValue <= hoverRating ? 'hovered' : ''}`}
              disabled={!interactive}
              onClick={() => interactive && onChange && onChange(starValue)}
              onMouseEnter={() => interactive && setHoverRating(starValue)}
              onMouseLeave={() => interactive && setHoverRating(null)}
              aria-label={`${starValue} Stars`}
              style={{
                cursor: interactive ? 'pointer' : 'default',
              }}
            >
              <Star
                size={starSizes[size]}
                fill={isFilled ? 'currentColor' : 'none'}
                strokeWidth={isFilled ? 0 : 2}
              />
            </button>
          );
        })}
      </div>

      {showScore && (
        <span className="star-score-text">
          {rating > 0 ? rating.toFixed(scoreDecimals) : '0.0'}
        </span>
      )}

      {interactive && hoverRating !== null && (
        <span
          style={{
            fontSize: '0.8rem',
            color: '#fbbf24',
            marginLeft: '0.5rem',
            fontWeight: 600,
          }}
        >
          {getLabel(hoverRating)}
        </span>
      )}
    </div>
  );
};
