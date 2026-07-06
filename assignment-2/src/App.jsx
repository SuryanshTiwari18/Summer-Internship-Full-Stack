import React, { useState, useEffect } from 'react';
import { api } from './services/api';
import { useLocalStorage } from './hooks/useLocalStorage';
import Navbar from './components/Navbar';
import FilterBar from './components/FilterBar';
import HotelGrid from './components/HotelGrid';
import HotelModal from './components/HotelModal';
import AdminPanel from './components/AdminPanel';
import { ToastContainer } from './components/Toast';
import { Heart, CalendarDays, MapPin, XCircle, ShieldAlert } from 'lucide-react';

export default function App() {
  // Theme & Routing
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  const [activeTab, setActiveTab] = useState('explore'); // 'explore' | 'bookings' | 'admin'

  // Application Data States (Persisted)
  const [bookings, setBookings] = useLocalStorage('bookings', []);
  const [favorites, setFavorites] = useLocalStorage('favorites', []); // Stores full hotel objects

  // Toasts
  const [toasts, setToasts] = useState([]);

  // Explore Tab State
  const [hotels, setHotels] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    min_price: '',
    max_price: '',
    min_rating: '',
    order_by: '-rating',
    limit: 12,
    skip: 0
  });

  // Modal details view
  const [selectedHotelId, setSelectedHotelId] = useState(null);

  // Sync theme with HTML attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Toast Management
  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Toggle Theme
  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
    addToast(`Switched to ${theme === 'light' ? 'Dark' : 'Light'} Mode`, 'info');
  };

  // Toggle Favorite (Stores full hotel object in favorites list)
  const handleToggleFavorite = (hotelId) => {
    const isCurrentlyFav = favorites.some((h) => h.id === hotelId);
    
    if (isCurrentlyFav) {
      setFavorites((prev) => prev.filter((h) => h.id !== hotelId));
      addToast('Removed hotel from shortlist', 'warning');
    } else {
      // Find the hotel details from our loaded list
      const hotelObj = hotels.find((h) => h.id === hotelId);
      if (hotelObj) {
        setFavorites((prev) => [...prev, hotelObj]);
        addToast('Hotel added to shortlist! ❤️', 'success');
      } else {
        addToast('Unable to shortlist this hotel', 'danger');
      }
    }
  };

  // Fetch hotels for Explore tab
  useEffect(() => {
    let active = true;
    const fetchHotels = async () => {
      try {
        setLoading(true);
        // Build payload filter params
        const params = {
          limit: filters.limit,
          skip: filters.skip,
          order_by: filters.order_by
        };

        if (filters.search) params.search = filters.search;
        if (filters.location) params.location = filters.location;
        if (filters.min_price) params.min_price = filters.min_price;
        if (filters.max_price) params.max_price = filters.max_price;
        if (filters.min_rating) params.min_rating = filters.min_rating;

        const res = await api.getHotels(params);
        if (active) {
          setHotels(res.data || []);
          setTotalCount(res.count || 0);
        }
      } catch (err) {
        console.error(err);
        if (active) {
          addToast('Failed to fetch hotels. Check your internet connection.', 'danger');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (activeTab === 'explore') {
      fetchHotels();
    }
    
    return () => { active = false; };
  }, [filters, activeTab]);

  // Booking Checkout handler
  const handleBookingSuccess = (newBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
    addToast(`Successfully booked ${newBooking.hotelName}! ✈️`, 'success');
  };

  // Cancel Booking
  const handleCancelBooking = (bookingId, hotelName) => {
    if (window.confirm(`Are you sure you want to cancel your booking at "${hotelName}"?`)) {
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
      addToast(`Cancelled booking at ${hotelName}`, 'warning');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* Premium Glassmorphism Navbar */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        theme={theme}
        toggleTheme={toggleTheme}
        bookingsCount={bookings.length}
        favoritesCount={favorites.length}
      />

      {/* Main Content Body */}
      <main style={{ flexGrow: 1, paddingBottom: '60px' }}>
        
        {activeTab === 'explore' && (
          <div className="app-container">
            {/* Hero Segment */}
            <div className="hero-wrapper">
              <h1 className="hero-title">Discover Your Next Haven</h1>
              <p className="hero-subtitle">
                Search and book from over 450+ premium handpicked hotels across India. Customize your search by location, pricing, rating, and manage your stays seamlessly.
              </p>
            </div>

            {/* Filter controls */}
            <FilterBar 
              filters={filters} 
              setFilters={setFilters} 
              totalCount={totalCount} 
            />

            {/* Main Hotel Grid */}
            <HotelGrid 
              hotels={hotels}
              loading={loading}
              filters={filters}
              setFilters={setFilters}
              totalCount={totalCount}
              favorites={favorites.map((h) => h.id)}
              onToggleFavorite={handleToggleFavorite}
              onViewDetails={setSelectedHotelId}
            />
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="app-container" style={{ padding: '40px 24px' }}>
            
            {/* Bookings History Section */}
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              Your Bookings
            </h2>
            
            {bookings.length === 0 ? (
              <div className="glass-card empty-state-card" style={{ margin: '20px 0 40px' }}>
                <CalendarDays className="empty-state-icon" size={44} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No Active Bookings</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  You haven't booked any hotels yet. Head over to the Explore tab to find your perfect stay.
                </p>
                <button className="btn btn-primary" onClick={() => setActiveTab('explore')}>
                  Start Exploring
                </button>
              </div>
            ) : (
              <div className="booking-history-grid" style={{ marginBottom: '50px' }}>
                {bookings.map((b) => (
                  <div key={b.id} className="glass-card booking-history-item animate-fade-in">
                    <img 
                      src={b.hotelThumbnail || "https://images.unsplash.com/photo-1566073771259-6a8506099945?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"} 
                      alt={b.hotelName} 
                      className="booking-history-img"
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080";
                      }}
                    />
                    <div className="booking-history-details">
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{b.hotelName}</h3>
                          <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Confirmed</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                          <MapPin size={12} />
                          <span>{b.hotelLocation}</span>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                          Stay for <strong>{b.nights} {b.nights > 1 ? 'nights' : 'night'}</strong> | <strong>{b.guests} {b.guests > 1 ? 'guests' : 'guest'}</strong> | Room Type: <strong>{b.roomType}</strong>
                        </p>
                      </div>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL PAID</div>
                          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-primary)', fontFamily: 'var(--font-display)' }}>
                            ₹{b.totalPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                          </div>
                        </div>
                        
                        <button 
                          className="btn btn-secondary btn-danger"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '4px' }}
                          onClick={() => handleCancelBooking(b.id, b.hotelName)}
                        >
                          <XCircle size={14} />
                          <span>Cancel Stay</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Shortlisted Favorites Section */}
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginTop: '40px' }}>
              Your Shortlisted Hotels
            </h2>
            
            {favorites.length === 0 ? (
              <div className="glass-card empty-state-card" style={{ margin: '20px 0' }}>
                <Heart className="empty-state-icon" size={44} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Shortlist is Empty</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Click the heart icon on any hotel card in the Explore tab to save hotels you like here.
                </p>
              </div>
            ) : (
              <div className="grid-cols-responsive animate-fade-in" style={{ marginTop: '24px' }}>
                {favorites.map((h) => (
                  <div key={h.id} className="glass-card hotel-card-item">
                    <div className="hotel-card-image-wrapper">
                      <img 
                        src={h.thumbnail || "https://images.unsplash.com/photo-1566073771259-6a8506099945?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"} 
                        alt={h.name} 
                        className="hotel-card-img" 
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080";
                        }}
                      />
                      <button 
                        className="hotel-card-fav-btn active"
                        onClick={() => handleToggleFavorite(h.id)}
                        title="Remove from Shortlist"
                      >
                        <Heart size={18} style={{ fill: 'var(--accent-danger)', color: 'var(--accent-danger)' }} />
                      </button>
                      <div className="hotel-card-location-tag">
                        <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <MapPin size={12} />
                          {h.location}
                        </span>
                      </div>
                    </div>
                    <div className="hotel-card-body">
                      <div className="hotel-card-title-row">
                        <h3 className="hotel-card-name">{h.name}</h3>
                        <div className="hotel-card-rating">
                          <Star size={14} style={{ fill: 'currentColor' }} />
                          <span>{parseFloat(h.rating || 0).toFixed(1)}</span>
                        </div>
                      </div>
                      <p className="hotel-card-description">{h.description}</p>
                      <div className="hotel-card-footer">
                        <div className="hotel-card-price-container">
                          <span className="hotel-card-price-label">Price per night</span>
                          <span className="hotel-card-price-value">₹{parseFloat(h.price || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                        </div>
                        <button 
                          className="btn btn-primary"
                          style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                          onClick={() => setSelectedHotelId(h.id)}
                        >
                          <span>Book Now</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'admin' && (
          <div className="app-container">
            <AdminPanel api={api} addToast={addToast} />
          </div>
        )}

      </main>

      {/* Footer Segment */}
      <footer style={{ backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)', padding: '30px 24px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
        <div className="app-container">
          <p>© 2026 Hotel Haven Platform. Built for the Full-Stack Engineering Showcase.</p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>
            API powered by <a href="https://demohotelsapi.pythonanywhere.com" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>demohotelsapi</a>. Images sourced via Unsplash.
          </p>
        </div>
      </footer>

      {/* Detailed Modal Overlay */}
      {selectedHotelId && (
        <HotelModal 
          hotelId={selectedHotelId} 
          onClose={() => setSelectedHotelId(null)}
          onBookingSuccess={handleBookingSuccess}
          api={api}
        />
      )}

      {/* Toast Alert Notifications */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />

    </div>
  );
}
