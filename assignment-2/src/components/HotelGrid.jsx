import React from 'react';
import HotelCard from './HotelCard';
import { ArrowLeft, ArrowRight, EyeOff } from 'lucide-react';

export default function HotelGrid({ 
  hotels, 
  loading, 
  filters, 
  setFilters, 
  totalCount, 
  favorites, 
  onToggleFavorite, 
  onViewDetails 
}) {
  const limit = filters.limit || 12;
  const skip = filters.skip || 0;

  // Calculate pages
  const currentPage = Math.floor(skip / limit) + 1;
  const totalPages = Math.ceil(totalCount / limit) || 1;

  const handlePageChange = (direction) => {
    const nextSkip = direction === 'next' ? skip + limit : Math.max(0, skip - limit);
    setFilters(prev => ({
      ...prev,
      skip: nextSkip
    }));
    // Scroll smoothly to top of grid
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  // Render Shimmer skeletons for premium loading experience
  if (loading) {
    return (
      <div style={{ margin: '20px 0' }}>
        <div className="grid-cols-responsive">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-card hotel-card-item" style={{ height: '380px' }}>
              <div className="shimmer" style={{ height: '200px', width: '100%' }}></div>
              <div className="hotel-card-body" style={{ gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div className="shimmer" style={{ height: '20px', width: '60%', borderRadius: '4px' }}></div>
                  <div className="shimmer" style={{ height: '20px', width: '15%', borderRadius: '4px' }}></div>
                </div>
                <div className="shimmer" style={{ height: '14px', width: '90%', borderRadius: '4px' }}></div>
                <div className="shimmer" style={{ height: '14px', width: '80%', borderRadius: '4px' }}></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '14px', borderTop: '1px solid var(--border-color)' }}>
                  <div className="shimmer" style={{ height: '24px', width: '30%', borderRadius: '4px' }}></div>
                  <div className="shimmer" style={{ height: '32px', width: '25%', borderRadius: '6px' }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Render Empty State if no hotels found
  if (hotels.length === 0) {
    return (
      <div className="glass-card empty-state-card animate-scale-up">
        <EyeOff className="empty-state-icon" size={48} />
        <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>No Hotels Match Your Criteria</h3>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
          We couldn't find any hotels matching your current search filters. Try widening your price range, choosing another city, or resetting filters.
        </p>
        <button 
          className="btn btn-primary"
          onClick={() => setFilters({
            search: '',
            location: '',
            min_price: '',
            max_price: '',
            min_rating: '',
            order_by: '-rating',
            limit: 12,
            skip: 0
          })}
        >
          Reset All Filters
        </button>
      </div>
    );
  }

  const showingStart = skip + 1;
  const showingEnd = Math.min(skip + hotels.length, totalCount);

  return (
    <div style={{ margin: '20px 0' }}>
      {/* Grid summary */}
      <div className="grid-header-summary animate-fade-in">
        <div>
          Showing <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{showingStart}-{showingEnd}</span> of{' '}
          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{totalCount}</span> hotels
        </div>
        <div style={{ fontWeight: 500 }}>
          Page {currentPage} of {totalPages}
        </div>
      </div>

      {/* Grid listing */}
      <div className="grid-cols-responsive">
        {hotels.map((hotel) => (
          <HotelCard
            key={hotel.id}
            hotel={hotel}
            isFavorite={favorites.includes(hotel.id)}
            onToggleFavorite={onToggleFavorite}
            onViewDetails={onViewDetails}
          />
        ))}
      </div>

      {/* Pagination row */}
      {totalPages > 1 && (
        <div className="pagination-row animate-fade-in">
          <button
            className="btn btn-secondary"
            disabled={skip === 0}
            onClick={() => handlePageChange('prev')}
            style={{ opacity: skip === 0 ? 0.5 : 1, cursor: skip === 0 ? 'not-allowed' : 'pointer' }}
          >
            <ArrowLeft size={16} />
            <span>Previous</span>
          </button>
          
          <span className="page-info">
            {currentPage} / {totalPages}
          </span>

          <button
            className="btn btn-secondary"
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange('next')}
            style={{ opacity: currentPage === totalPages ? 0.5 : 1, cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
          >
            <span>Next</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
