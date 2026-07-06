import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, X, Loader2, Star, Check } from 'lucide-react';

const CITIES = [
  "Ahmedabad", "Bengaluru", "Chennai", "Delhi", "Goa", 
  "Gurgaon", "Hyderabad", "Jaipur", "Kolkata", "Mumbai", 
  "Noida", "Pune"
];

export default function AdminPanel({ api, addToast }) {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  
  // Search & Pagination in admin table
  const [searchTerm, setSearchTerm] = useState('');
  const [skip, setSkip] = useState(0);
  const limit = 10;

  // Form Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHotel, setEditingHotel] = useState(null); // null means adding a new hotel
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    location: 'Mumbai',
    price: '',
    rating: '4.0',
    description: '',
    thumbnail: '',
    photos: ''
  });

  const fetchAdminHotels = async () => {
    try {
      setLoading(true);
      const res = await api.getHotels({
        search: searchTerm,
        limit: limit,
        skip: skip
      });
      setHotels(res.data);
      setTotalCount(res.count);
    } catch (err) {
      console.error(err);
      addToast("Failed to fetch hotels for Admin panel.", "danger");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminHotels();
  }, [searchTerm, skip]);

  const handleOpenAdd = () => {
    setEditingHotel(null);
    setFormData({
      name: '',
      location: 'Mumbai',
      price: '',
      rating: '4.0',
      description: '',
      thumbnail: '',
      photos: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (hotel) => {
    setEditingHotel(hotel);
    setFormData({
      name: hotel.name,
      location: hotel.location,
      price: hotel.price,
      rating: hotel.rating.toString(),
      description: hotel.description || '',
      thumbnail: hotel.thumbnail || '',
      // Photos array converted back to comma-separated string for editing
      photos: hotel.photos ? hotel.photos.join(', ') : ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This action modifies the live API database.`)) {
      try {
        await api.deleteHotel(id);
        addToast(`Successfully deleted ${name}!`, "success");
        // refresh list
        fetchAdminHotels();
      } catch (err) {
        console.error(err);
        addToast(`Failed to delete hotel. Please try again.`, "danger");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    // format payload
    const photosArr = formData.photos
      ? formData.photos.split(',').map(s => s.trim()).filter(s => s.length > 0)
      : [];

    const payload = {
      name: formData.name,
      location: formData.location,
      price: formData.price,
      rating: parseFloat(formData.rating || 1.0),
      description: formData.description,
      thumbnail: formData.thumbnail || "https://images.unsplash.com/photo-1566073771259-6a8506099945?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080",
      photos: photosArr
    };

    try {
      if (editingHotel) {
        // Update operation
        await api.updateHotel(editingHotel.id, payload);
        addToast(`Successfully updated "${payload.name}"!`, "success");
      } else {
        // Create operation
        await api.createHotel(payload);
        addToast(`Successfully created "${payload.name}"!`, "success");
      }
      setIsModalOpen(false);
      fetchAdminHotels();
    } catch (err) {
      console.error(err);
      addToast(err.message || "Operation failed. Check if details are correct.", "danger");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePageChange = (direction) => {
    const nextSkip = direction === 'next' ? skip + limit : Math.max(0, skip - limit);
    setSkip(nextSkip);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '30px 0' }}>
      {/* Admin Title & Create Header */}
      <div className="admin-header-row">
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>Admin Dashboard</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            Manage the global hotel catalog. Create, edit, or delete items on the live API system.
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} />
          <span>Add New Hotel</span>
        </button>
      </div>

      {/* Filter and search */}
      <div className="glass-card" style={{ padding: '16px', marginBottom: '24px', display: 'flex', gap: '16px', alignItems: 'center' }}>
        <div className="search-input-wrapper" style={{ flexGrow: 1 }}>
          <Search size={18} className="search-icon-left" />
          <input
            type="text"
            className="search-input"
            style={{ padding: '10px 12px 10px 42px', fontSize: '0.9rem' }}
            placeholder="Search catalog by name or location..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSkip(0);
            }}
          />
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', minWidth: 'fit-content' }}>
          Total Catalog: <strong>{totalCount}</strong> hotels
        </div>
      </div>

      {/* Catalog Table */}
      <div className="glass-card admin-table-card">
        {loading ? (
          <div style={{ padding: '60px 0', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
            <Loader2 className="spin" size={24} style={{ animation: 'spin 1s infinite linear' }} />
            <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>Loading catalog database...</span>
          </div>
        ) : hotels.length === 0 ? (
          <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No hotels found matching your query.
          </div>
        ) : (
          <>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Hotel Name</th>
                  <th>Location</th>
                  <th>Price</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {hotels.map((hotel) => (
                  <tr key={hotel.id}>
                    <td>
                      <img 
                        src={hotel.thumbnail || "https://images.unsplash.com/photo-1566073771259-6a8506099945?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"} 
                        alt={hotel.name} 
                        className="admin-table-img"
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1566073771259-6a8506099945?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080";
                        }}
                      />
                    </td>
                    <td style={{ fontWeight: 600 }}>{hotel.name}</td>
                    <td>{hotel.location}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                      ₹{parseFloat(hotel.price || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                        <Star size={14} className="star-filled" />
                        {parseFloat(hotel.rating || 0).toFixed(1)}
                      </div>
                    </td>
                    <td>
                      <div className="actions-cell-buttons">
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                          onClick={() => handleOpenEdit(hotel)}
                        >
                          <Edit size={12} />
                          <span>Edit</span>
                        </button>
                        <button 
                          className="btn btn-secondary btn-danger" 
                          style={{ padding: '6px 12px', fontSize: '0.8rem', color: '#fff' }}
                          onClick={() => handleDelete(hotel.id, hotel.name)}
                        >
                          <Trash2 size={12} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Admin Pagination */}
            {totalCount > limit && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '24px' }}>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                  disabled={skip === 0}
                  onClick={() => handlePageChange('prev')}
                >
                  Prev
                </button>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                  Page {Math.floor(skip / limit) + 1} of {Math.ceil(totalCount / limit)}
                </span>
                <button
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                  disabled={skip + limit >= totalCount}
                  onClick={() => handlePageChange('next')}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add / Edit Hotel Dialog Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="glass-card modal-dialog animate-scale-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
            <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
              <X size={20} />
            </button>

            <div style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '20px' }}>
                {editingHotel ? `Edit "${editingHotel.name}"` : 'Add New Hotel'}
              </h3>

              <form onSubmit={handleSubmit}>
                <div className="admin-form-grid">
                  <div className="form-group form-full-row">
                    <label className="form-label">Hotel Name</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Hotel Grand Regent"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Location (City)</label>
                    <select
                      className="form-control"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    >
                      {CITIES.map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Price per Night (₹)</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 4500"
                      min="1"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Rating (1.0 to 5.0)</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 4.5"
                      step="0.1"
                      min="1"
                      max="5"
                      required
                      value={formData.rating}
                      onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Thumbnail URL</label>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://example.com/thumbnail.jpg"
                      value={formData.thumbnail}
                      onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                    />
                  </div>

                  <div className="form-group form-full-row">
                    <label className="form-label">Description</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder="Enter a descriptive summary of the hotel, its location, nearby highlights..."
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      style={{ resize: 'vertical' }}
                    ></textarea>
                  </div>

                  <div className="form-group form-full-row">
                    <label className="form-label">Image Gallery URLs (Comma separated)</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                      value={formData.photos}
                      onChange={(e) => setFormData({ ...formData, photos: e.target.value })}
                      style={{ resize: 'vertical' }}
                    ></textarea>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'flex-end' }}>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => setIsModalOpen(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="spin" size={16} style={{ animation: 'spin 1s infinite linear' }} />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>{editingHotel ? 'Save Changes' : 'Create Hotel'}</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
