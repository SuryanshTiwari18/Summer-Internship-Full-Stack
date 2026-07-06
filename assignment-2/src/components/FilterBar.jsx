import React, { useState, useEffect } from 'react';
import { Search, RotateCcw, SlidersHorizontal, Star } from 'lucide-react';

const CITIES = [
  "Ahmedabad", "Bengaluru", "Chennai", "Delhi", "Goa", 
  "Gurgaon", "Hyderabad", "Jaipur", "Kolkata", "Mumbai", 
  "Noida", "Pune"
];

export default function FilterBar({ filters, setFilters, totalCount }) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [searchTerm, setSearchTerm] = useState(filters.search || '');

  // Debounce search term changes to prevent spamming queries
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: searchTerm, skip: 0 }));
    }, 400);

    return () => clearTimeout(timer);
  }, [searchTerm, setFilters]);

  // Sync search input if filters are reset externally
  useEffect(() => {
    if (filters.search !== searchTerm) {
      setSearchTerm(filters.search || '');
    }
  }, [filters.search]);

  const handleCityToggle = (city) => {
    setFilters(prev => {
      const isCurrentlySelected = prev.location === city;
      return {
        ...prev,
        location: isCurrentlySelected ? '' : city,
        skip: 0
      };
    });
  };

  const handleRatingChange = (ratingVal) => {
    setFilters(prev => {
      // Toggle off if clicking the same rating
      const nextRating = prev.min_rating === ratingVal ? '' : ratingVal;
      return {
        ...prev,
        min_rating: nextRating,
        skip: 0
      };
    });
  };

  const resetAllFilters = () => {
    setSearchTerm('');
    setFilters({
      search: '',
      location: '',
      min_price: '',
      max_price: '',
      min_rating: '',
      order_by: '-rating',
      limit: 12,
      skip: 0
    });
  };

  const handlePriceChange = (field, val) => {
    setFilters(prev => ({
      ...prev,
      [field]: val,
      skip: 0
    }));
  };

  return (
    <div className="glass-card filters-card animate-fade-in">
      {/* Primary search row */}
      <div className="filters-search-row">
        <div className="search-input-wrapper">
          <Search size={20} className="search-icon-left" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by hotel name, features, or details..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className={`btn btn-secondary ${showAdvanced ? 'btn-primary' : ''}`}
            onClick={() => setShowAdvanced(!showAdvanced)}
            title="Toggle advanced filters"
          >
            <SlidersHorizontal size={18} />
            <span>Filters</span>
          </button>

          <button 
            className="btn btn-secondary"
            onClick={resetAllFilters}
            title="Reset all filters"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="filters-expand-grid">
          {/* Price Range Filter */}
          <div className="filter-item">
            <span className="form-label">Price Range (₹)</span>
            <div className="range-slider-wrapper">
              <div className="range-inputs">
                <input
                  type="number"
                  className="range-input"
                  placeholder="Min"
                  value={filters.min_price}
                  onChange={(e) => handlePriceChange('min_price', e.target.value)}
                />
                <span style={{ color: 'var(--text-muted)' }}>to</span>
                <input
                  type="number"
                  className="range-input"
                  placeholder="Max"
                  value={filters.max_price}
                  onChange={(e) => handlePriceChange('max_price', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Rating Filter */}
          <div className="filter-item">
            <span className="form-label">Minimum Rating</span>
            <div className="rating-stars-filter">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="filter-star-btn"
                  onClick={() => handleRatingChange(star)}
                >
                  <Star
                    size={22}
                    className={filters.min_rating >= star ? 'star-filled' : 'star-empty'}
                  />
                </button>
              ))}
              {filters.min_rating && (
                <span style={{ fontSize: '0.85rem', fontWeight: 600, marginLeft: '8px', color: 'var(--text-secondary)' }}>
                  {filters.min_rating}+ Stars
                </span>
              )}
            </div>
          </div>

          {/* Sorting Option */}
          <div className="filter-item">
            <span className="form-label">Sort By</span>
            <select
              className="form-control"
              style={{ padding: '10px 14px' }}
              value={filters.order_by}
              onChange={(e) => setFilters(prev => ({ ...prev, order_by: e.target.value, skip: 0 }))}
            >
              <option value="-rating">Rating: High to Low</option>
              <option value="rating">Rating: Low to High</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
              <option value="-name">Name: Z to A</option>
            </select>
          </div>
        </div>
      )}

      {/* Location badges */}
      <div>
        <span className="form-label" style={{ marginBottom: '10px' }}>🏙️ Filter by Location</span>
        <div className="location-badges-row">
          {CITIES.map((city) => (
            <button
              key={city}
              className={`location-badge-item ${filters.location === city ? 'active' : ''}`}
              onClick={() => handleCityToggle(city)}
            >
              {city}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
