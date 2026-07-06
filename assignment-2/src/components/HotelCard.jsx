import React from 'react';
import { Heart, Star, MapPin, ArrowRight } from 'lucide-react';

export default function HotelCard({ 
  hotel, 
  isFavorite, 
  onToggleFavorite, 
  onViewDetails 
}) {
  const { id, name, price, rating, location, description, thumbnail } = hotel;

  // Fallback image url if thumbnail doesn't load or is empty
  const fallbackImg = "https://images.unsplash.com/photo-1566073771259-6a8506099945?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080";

  const handleImageError = (e) => {
    e.target.src = fallbackImg;
  };

  // Convert decimal rating to float and format
  const formattedRating = typeof rating === 'number' ? rating.toFixed(1) : parseFloat(rating || 0).toFixed(1);
  // Format price per night
  const formattedPrice = parseFloat(price || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0
  });

  return (
    <div className="glass-card hotel-card-item animate-scale-up">
      {/* Thumbnail Container */}
      <div className="hotel-card-image-wrapper">
        <img 
          src={thumbnail || fallbackImg} 
          alt={name} 
          className="hotel-card-img" 
          onError={handleImageError}
          loading="lazy"
        />
        
        {/* Favorite Icon */}
        <button 
          className={`hotel-card-fav-btn ${isFavorite ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(id);
          }}
          title={isFavorite ? 'Remove from Shortlist' : 'Shortlist Hotel'}
        >
          <Heart 
            size={18} 
            style={{ 
              fill: isFavorite ? 'var(--accent-danger)' : 'none', 
              stroke: isFavorite ? 'var(--accent-danger)' : 'currentColor' 
            }} 
          />
        </button>

        {/* Location Overlay Tag */}
        <div className="hotel-card-location-tag">
          <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <MapPin size={12} />
            {location}
          </span>
        </div>
      </div>

      {/* Details Container */}
      <div className="hotel-card-body">
        <div className="hotel-card-title-row">
          <h3 className="hotel-card-name">{name}</h3>
          
          <div className="hotel-card-rating">
            <Star size={14} style={{ fill: 'currentColor' }} />
            <span>{formattedRating}</span>
          </div>
        </div>

        <p className="hotel-card-description">{description}</p>

        {/* Card Footer */}
        <div className="hotel-card-footer">
          <div className="hotel-card-price-container">
            <span className="hotel-card-price-label">Price per night</span>
            <span className="hotel-card-price-value">₹{formattedPrice}</span>
          </div>

          <button 
            className="btn btn-primary"
            style={{ padding: '8px 14px', fontSize: '0.85rem' }}
            onClick={() => onViewDetails(id)}
          >
            <span>Details</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
