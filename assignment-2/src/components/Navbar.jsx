import React from 'react';
import { Sun, Moon, Hotel, CalendarRange, Heart, ShieldAlert } from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  theme, 
  toggleTheme, 
  bookingsCount, 
  favoritesCount 
}) {
  return (
    <header className="glass-card header-wrapper">
      <div className="header-container app-container">
        {/* Logo */}
        <div className="logo-link" onClick={() => setActiveTab('explore')}>
          <Hotel size={24} style={{ fill: 'currentColor' }} />
          <span>Hotel Haven</span>
        </div>

        {/* Navigation Tabs */}
        <nav className="nav-links">
          <button 
            className={`nav-link ${activeTab === 'explore' ? 'active' : ''}`}
            onClick={() => setActiveTab('explore')}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Hotel size={16} />
              Explore
            </span>
          </button>
          
          <button 
            className={`nav-link ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CalendarRange size={16} />
              My Bookings
              {bookingsCount > 0 && (
                <span className="badge badge-indigo" style={{ padding: '2px 6px', fontSize: '0.75rem' }}>
                  {bookingsCount}
                </span>
              )}
            </span>
          </button>
          
          <button 
            className={`nav-link ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldAlert size={16} />
              Admin
            </span>
          </button>
        </nav>

        {/* Theme and Actions */}
        <div className="header-actions">
          {favoritesCount > 0 && activeTab === 'explore' && (
            <div 
              style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}
              title={`${favoritesCount} favorites`}
            >
              <Heart size={16} style={{ fill: 'var(--accent-danger)', color: 'var(--accent-danger)' }} />
              <span style={{ fontWeight: 600 }}>{favoritesCount}</span>
            </div>
          )}
          
          <button 
            onClick={toggleTheme} 
            className="theme-toggle-btn"
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
