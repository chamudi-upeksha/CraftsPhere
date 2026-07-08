import React from 'react';
import StarRating from './StarRating';

const ReviewCard = ({ review }) => {
  const formattedDate = review.review_date 
    ? new Date(review.review_date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    : 'Recent Review';

  return (
    <div className="bg-background border border-surface border-opacity-50 p-5 rounded-2xl shadow-sm">
      <div className="flex justify-between items-start mb-2.5">
        <div>
          <h4 className="font-serif font-bold text-text">
            {review.buyer?.full_name || 'Verified Buyer'}
          </h4>
          <span className="text-[10px] text-secondary font-medium">
            {formattedDate}
          </span>
        </div>
        <StarRating rating={review.rating} size={14} />
      </div>
      <p className="text-sm text-text leading-relaxed italic bg-surface bg-opacity-20 p-3 rounded-lg border-l-2 border-accent">
        "{review.comment}"
      </p>
    </div>
  );
};

export default ReviewCard;
