import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, MapPin, Star, Wifi, Coffee, Tv, Waves, ShieldAlert, BadgeInfo } from 'lucide-react';
import BookingForm from './BookingForm';

// Sample reviews data database to draw from based on ratings
const POSITIVE_REVIEWS = [
  { author: "Arjun Mehta", comment: "Outstanding service and exceptionally clean rooms. The staff went above and beyond to make our stay comfortable." },
  { author: "Priya Sharma", comment: "Absolutely loved the ambiance and the pool. The breakfast spread was delicious. Highly recommend!" },
  { author: "David Vance", comment: "A perfect blend of luxury and comfort. Great location near tourist attractions." }
];

const MIXED_REVIEWS = [
  { author: "Rajesh Kumar", comment: "Decent room size and good location. However, room service took longer than expected." },
  { author: "Sneha Patel", comment: "The property is beautiful but price is slightly on the higher side. Staff was friendly." },
  { author: "Anita Desai", comment: "Fairly clean, standard amenities. Good for a business trip, but nothing spectacular." }
];

const POOR_REVIEWS = [
  { author: "Vikram Singh", comment: "Not satisfied with the service. The room was not ready at check-in time." },
  { author: "Karan Johar", comment: "Average amenities. The Wi-Fi signal was weak in our room on the third floor." }
];

export default function HotelModal({ hotelId, onClose, onBookingSuccess, api }) {
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Carousel states
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  // Fetch hotel details on mount
  useEffect(() => {
    let active = true;
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const res = await api.getHotelById(hotelId);
        if (active) {
          setHotel(res.data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError("Failed to load hotel details. Please try again.");
          console.error(err);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDetails();
    return () => { active = false; };
  }, [hotelId, api]);

  // Generate deterministic reviews based on hotel rating and id
  const getMockReviews = (rating, id) => {
    const list = [];
    const seed = (id % 3);
    
    if (rating >= 4.0) {
      list.push(POSITIVE_REVIEWS[seed % POSITIVE_REVIEWS.length]);
      list.push(POSITIVE_REVIEWS[(seed + 1) % POSITIVE_REVIEWS.length]);
      list.push(MIXED_REVIEWS[seed % MIXED_REVIEWS.length]);
    } else if (rating >= 3.0) {
      list.push(MIXED_REVIEWS[seed % MIXED_REVIEWS.length]);
      list.push(MIXED_REVIEWS[(seed + 1) % MIXED_REVIEWS.length]);
      list.push(POSITIVE_REVIEWS[seed % POSITIVE_REVIEWS.length]);
    } else {
      list.push(POOR_REVIEWS[seed % POOR_REVIEWS.length]);
      list.push(MIXED_REVIEWS[seed % MIXED_REVIEWS.length]);
    }
    return list;
  };

  const handleNextPhoto = () => {
    if (!hotel || !hotel.photos) return;
    setActivePhotoIdx((prev) => (prev + 1) % hotel.photos.length);
  };

  const handlePrevPhoto = () => {
    if (!hotel || !hotel.photos) return;
    setActivePhotoIdx((prev) => (prev - 1 + hotel.photos.length) % hotel.photos.length);
  };

  // Close modal on escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass-card modal-dialog animate-scale-up" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        {loading && (
          <div style={{ padding: '60px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div className="shimmer" style={{ width: '50px', height: '50px', borderRadius: '50%' }}></div>
            <div style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Loading hotel details...</div>
          </div>
        )}

        {error && (
          <div style={{ padding: '60px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <BadgeInfo size={40} style={{ color: 'var(--accent-danger)' }} />
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{error}</div>
            <button className="btn btn-secondary" onClick={onClose}>Close</button>
          </div>
        )}

        {!loading && !error && hotel && (
          <>
            {/* Header image slider */}
            <div className="modal-carousel-wrapper">
              {hotel.photos && hotel.photos.length > 0 ? (
                hotel.photos.map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`${hotel.name} view ${index + 1}`}
                    className={`modal-carousel-slide ${index === activePhotoIdx ? 'active' : ''}`}
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080";
                    }}
                  />
                ))
              ) : (
                <img
                  src={hotel.thumbnail || "https://images.unsplash.com/photo-1566073771259-6a8506099945?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"}
                  alt={hotel.name}
                  className="modal-carousel-slide active"
                />
              )}

              {/* Slider Controls */}
              {hotel.photos && hotel.photos.length > 1 && (
                <>
                  <button className="carousel-arrow carousel-arrow-left" onClick={handlePrevPhoto}>
                    <ChevronLeft size={24} />
                  </button>
                  <button className="carousel-arrow carousel-arrow-right" onClick={handleNextPhoto}>
                    <ChevronRight size={24} />
                  </button>
                  
                  <div className="carousel-indicators">
                    {hotel.photos.map((_, index) => (
                      <div
                        key={index}
                        className={`carousel-dot ${index === activePhotoIdx ? 'active' : ''}`}
                        onClick={() => setActivePhotoIdx(index)}
                      ></div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Content layout grid */}
            <div className="modal-content-grid">
              {/* Left Details column */}
              <div className="modal-details-col">
                <div className="modal-details-title-row">
                  <h2 className="modal-details-name">{hotel.name}</h2>
                  
                  <div className="modal-details-meta">
                    <div className="modal-details-location">
                      <MapPin size={16} />
                      <span>{hotel.location}</span>
                    </div>

                    <div className="hotel-card-rating">
                      <Star size={14} style={{ fill: 'currentColor' }} />
                      <span>{parseFloat(hotel.rating || 0).toFixed(1)} / 5.0</span>
                    </div>
                  </div>
                </div>

                <p className="modal-description">{hotel.description}</p>

                {/* Amenities section */}
                <div className="modal-amenities">
                  <h4 className="modal-section-title">Luxury Amenities Included</h4>
                  <div className="amenities-grid">
                    <div className="amenity-item">
                      <Wifi size={16} /> <span>High-Speed WiFi</span>
                    </div>
                    <div className="amenity-item">
                      <Coffee size={16} /> <span>Complementary Breakfast</span>
                    </div>
                    <div className="amenity-item">
                      <Waves size={16} /> <span>Infinity Pool Access</span>
                    </div>
                    <div className="amenity-item">
                      <Tv size={16} /> <span>HD Smart TV</span>
                    </div>
                  </div>
                </div>

                {/* Reviews Section */}
                <div className="reviews-section">
                  <h4 className="modal-section-title">Guest Reviews</h4>
                  {getMockReviews(parseFloat(hotel.rating || 0), hotel.id).map((rev, index) => (
                    <div key={index} className="review-card">
                      <div className="review-header">
                        <span className="review-author">{rev.author}</span>
                        <div className="stars-container">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              size={12} 
                              className={i < Math.round(parseFloat(hotel.rating || 0)) ? 'star-filled' : 'star-empty'} 
                            />
                          ))}
                        </div>
                      </div>
                      <p className="review-comment">"{rev.comment}"</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Booking column */}
              <div>
                <div className="glass-card booking-checkout-panel">
                  <div className="booking-panel-price-row">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Price / Night</span>
                    <span className="booking-panel-price-value">₹{parseFloat(hotel.price || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                  </div>
                  <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />
                  
                  <BookingForm 
                    hotel={hotel} 
                    onBookingSuccess={onBookingSuccess} 
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
