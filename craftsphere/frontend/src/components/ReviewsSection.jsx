import React, { useState, useEffect } from "react";
import StarRating from "./StarRating";
import api from "../services/api";

const ReviewsSection = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await api.get("/reviews/featured");
        if (response.data.success) {
          setReviews(response.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch featured reviews", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);
  return (
    <section className="py-16 bg-surface bg-opacity-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-text">
            Customer Stories
          </h2>
          <p className="text-secondary text-sm sm:text-base">
            See what our community has to say about the quality and authenticity
            of our handcrafted products.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {loading ? (
            <div className="col-span-full text-center py-8 text-secondary">
              Loading reviews...
            </div>
          ) : reviews.length > 0 ? (
            reviews.map((review) => (
              <div
                key={review.id}
                className="bg-background rounded-2xl p-6 shadow-sm border border-surface hover:shadow-md transition-shadow"
              >
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-primary bg-opacity-20 rounded-full flex items-center justify-center text-primary font-bold text-lg uppercase">
                    {review.buyer?.full_name?.charAt(0) || "C"}
                  </div>
                  <div>
                    <h4 className="font-bold text-text">
                      {review.buyer?.full_name || "Customer"}
                    </h4>
                    <p className="text-xs text-secondary">
                      {review.buyer?.address || "Verified Buyer"}
                    </p>
                  </div>
                </div>
                <div className="mb-3">
                  <StarRating rating={review.rating} />
                </div>
                <p className="text-secondary text-sm leading-relaxed italic line-clamp-4">
                  "{review.comment}"
                </p>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-8 text-secondary">
              No featured reviews yet.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
