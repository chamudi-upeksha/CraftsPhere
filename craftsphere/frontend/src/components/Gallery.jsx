import React, { useState, useEffect } from "react";
import api from "../services/api";
import { resolveImageUrl, handleImageError } from "../utils/imageUrl";

const Gallery = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const response = await api.get("/gallery");
        if (response.data.success) {
          setImages(
            response.data.data.map((img) => resolveImageUrl(img.image_url)),
          );
        }
      } catch (err) {
        console.error("Failed to load gallery images", err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);
  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-text">
            Crafts in Life
          </h2>
          <p className="text-secondary text-sm sm:text-base">
            See how our authentic handcrafts can transform your living spaces
            with traditional elegance.
          </p>
        </div>

        <div className="flex overflow-x-auto gap-4 md:gap-6 pb-6 pt-2 hide-scroll-bar snap-x snap-mandatory">
          {loading ? (
            <div className="w-full text-center py-10 text-secondary">
              Loading gallery...
            </div>
          ) : images.length > 0 ? (
            images.map((src, idx) => (
              <div
                key={idx}
                className="relative group rounded-2xl overflow-hidden bg-surface flex-shrink-0 w-[65vw] sm:w-[40vw] md:w-[30vw] lg:w-[25vw] aspect-[4/5] snap-start shadow-sm border border-surface"
              >
                <img
                  src={src}
                  alt={`Gallery visual ${idx + 1}`}
                  onError={handleImageError}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-text bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300"></div>
              </div>
            ))
          ) : (
            <div className="w-full text-center py-10 text-secondary">
              No gallery images found.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Gallery;
