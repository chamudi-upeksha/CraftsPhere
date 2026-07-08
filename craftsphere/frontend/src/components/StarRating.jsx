import React from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating, size = 16 }) => {
  const roundedRating = Math.round(rating || 0);

  return (
    <div className="flex items-center space-x-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={`${
            star <= roundedRating
              ? 'fill-accent text-accent'
              : 'text-surface fill-transparent'
          }`}
        />
      ))}
    </div>
  );
};

export default StarRating;
