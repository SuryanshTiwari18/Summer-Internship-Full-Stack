import React, { useState, useEffect } from 'react';
import { Calendar, Users, CreditCard, ChevronRight, Check } from 'lucide-react';

export default function BookingForm({ hotel, onBookingSuccess }) {
  const [step, setStep] = useState(1); // 1: Select dates/room, 2: Payment/Confirmation
  
  // Date states (default to today and tomorrow)
  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);
  const [guests, setGuests] = useState(1);
  const [roomType, setRoomType] = useState('Standard');
  
  // Payment states
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  
  // Computed values
  const [nights, setNights] = useState(1);
  const [priceBreakdown, setPriceBreakdown] = useState({
    subtotal: 0,
    multiplier: 1,
    tax: 0,
    total: 0
  });

  // Calculate nights and price when dates or roomType changes
  useEffect(() => {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    let diffDays = 1;
    if (checkOutDate > checkInDate) {
      const diffTime = Math.abs(checkOutDate - checkInDate);
      diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    setNights(diffDays);

    // Multipliers for room types
    let multiplier = 1;
    if (roomType === 'Deluxe') multiplier = 1.3;
    if (roomType === 'Suite') multiplier = 1.7;

    const basePrice = parseFloat(hotel.price || 0);
    const subtotal = basePrice * diffDays * multiplier;
    const tax = subtotal * 0.18; // 18% GST
    const total = subtotal + tax;

    setPriceBreakdown({
      subtotal,
      multiplier,
      tax,
      total
    });
  }, [checkIn, checkOut, roomType, hotel.price]);

  // Adjust checkOut if user inputs checkIn after checkOut
  const handleCheckInChange = (val) => {
    setCheckIn(val);
    const inDate = new Date(val);
    const outDate = new Date(checkOut);
    if (outDate <= inDate) {
      const nextDay = new Date(inDate);
      nextDay.setDate(nextDay.getDate() + 1);
      setCheckOut(nextDay.toISOString().split('T')[0]);
    }
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
    }
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    // Simulate booking creation
    const booking = {
      id: `BK-${Math.floor(100000 + Math.random() * 900000)}`,
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelThumbnail: hotel.thumbnail,
      hotelLocation: hotel.location,
      checkIn,
      checkOut,
      guests,
      roomType,
      nights,
      totalPrice: priceBreakdown.total,
      bookedAt: new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    };

    onBookingSuccess(booking);
    setStep(3); // Success page
  };

  if (step === 3) {
    return (
      <div className="checkout-success-view animate-scale-up">
        <div className="success-icon-badge">
          <Check size={32} />
        </div>
        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>Booking Confirmed!</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '10px' }}>
          Your stay at <strong>{hotel.name}</strong> has been successfully booked.
        </p>
        
        <div 
          className="glass-card" 
          style={{ width: '100%', padding: '16px', fontSize: '0.85rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '8px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Room Type</span>
            <span style={{ fontWeight: 600 }}>{roomType} ({nights} {nights > 1 ? 'nights' : 'night'})</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Guests</span>
            <span style={{ fontWeight: 600 }}>{guests} {guests > 1 ? 'people' : 'person'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-muted)' }}>Dates</span>
            <span style={{ fontWeight: 600 }}>{checkIn} to {checkOut}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '8px', marginTop: '4px' }}>
            <span style={{ fontWeight: 700 }}>Total Paid</span>
            <span style={{ fontWeight: 800, color: 'var(--accent-primary)' }}>₹{priceBreakdown.total.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Steps indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
        <span style={{ color: step === 1 ? 'var(--accent-primary)' : 'var(--text-primary)' }}>1. Details</span>
        <ChevronRight size={14} />
        <span style={{ color: step === 2 ? 'var(--accent-primary)' : 'inherit' }}>2. Payment</span>
      </div>

      {step === 1 ? (
        <form onSubmit={handleNextStep}>
          <div className="form-group">
            <label className="form-label">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={14} /> Check-In Date
              </span>
            </label>
            <input
              type="date"
              className="form-control"
              min={today}
              required
              value={checkIn}
              onChange={(e) => handleCheckInChange(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={14} /> Check-Out Date
              </span>
            </label>
            <input
              type="date"
              className="form-control"
              min={checkIn}
              required
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Users size={14} /> Guests
              </span>
            </label>
            <select
              className="form-control"
              value={guests}
              onChange={(e) => setGuests(parseInt(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'Guest' : 'Guests'}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Room Category</label>
            <select
              className="form-control"
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
            >
              <option value="Standard">Standard (Base Price)</option>
              <option value="Deluxe">Deluxe (+30%)</option>
              <option value="Suite">Suite (+70%)</option>
            </select>
          </div>

          {/* Pricing Details summary */}
          <div style={{ padding: '14px', backgroundColor: 'var(--bg-secondary)', borderRadius: '10px', marginBottom: '20px', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span>Base Rate x {nights} {nights > 1 ? 'nights' : 'night'}</span>
              <span>₹{(parseFloat(hotel.price || 0) * nights).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
            </div>
            {priceBreakdown.multiplier > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--accent-primary)' }}>
                <span>Room Upgrade ({roomType})</span>
                <span>+{(priceBreakdown.multiplier * 100 - 100).toFixed(0)}%</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span>Taxes & GST (18%)</span>
              <span>₹{priceBreakdown.tax.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '8px', fontWeight: 700, fontSize: '0.95rem' }}>
              <span>Total</span>
              <span style={{ color: 'var(--text-primary)' }}>₹{priceBreakdown.total.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Proceed to Payment
          </button>
        </form>
      ) : (
        <form onSubmit={handlePaymentSubmit}>
          <div className="form-group">
            <label className="form-label">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CreditCard size={14} /> Card Number
              </span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="4111 2222 3333 4444"
              maxLength="19"
              required
              value={cardNumber}
              onChange={(e) => {
                // simple formatting
                const v = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                const matches = v.match(/\d{4,16}/g);
                const match = (matches && matches[0]) || '';
                const parts = [];
                for (let i = 0, len = match.length; i < len; i += 4) {
                  parts.push(match.substring(i, i + 4));
                }
                if (parts.length > 0) {
                  setCardNumber(parts.join(' '));
                } else {
                  setCardNumber(v);
                }
              }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Cardholder Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="John Doe"
              required
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Expiry (MM/YY)</label>
              <input
                type="text"
                className="form-control"
                placeholder="12/28"
                maxLength="5"
                required
                value={cardExpiry}
                onChange={(e) => {
                  let v = e.target.value.replace(/[^0-9]/g, '');
                  if (v.length > 2) {
                    setCardExpiry(`${v.substring(0, 2)}/${v.substring(2, 4)}`);
                  } else {
                    setCardExpiry(v);
                  }
                }}
              />
            </div>
            
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">CVV</label>
              <input
                type="password"
                className="form-control"
                placeholder="•••"
                maxLength="3"
                required
                value={cardCvv}
                onChange={(e) => setCardCvv(e.target.value.replace(/[^0-9]/g, ''))}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button 
              type="button" 
              className="btn btn-secondary" 
              style={{ flex: 1 }}
              onClick={() => setStep(1)}
            >
              Back
            </button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
              Pay ₹{priceBreakdown.total.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
