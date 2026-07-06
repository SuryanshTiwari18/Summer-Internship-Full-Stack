# 🏨 Hotel Haven: Premium Hotel Search & Management Platform

**Hotel Haven** is a state-of-the-art, interactive, and responsive web application designed for discovering, shortlisting, booking, and managing hotels across major Indian cities. It integrates seamlessly with the Demo Hotels API.

The project is built using **Vite + React** and styled with **custom Vanilla CSS** to ensure a premium visual design, smooth animations, a glassmorphic aesthetic, and a fully functional dark/light mode.

---

## ✨ Features

### 1. Interactive Explorer
- **Live Search**: Real-time filtering of hotels by name, highlights, or description.
- **Location Filter Badges**: Quick-filter by 12 major Indian cities (Delhi, Mumbai, Bengaluru, Goa, Pune, etc.).
- **Advanced Controls**: Toggleable price range inputs (Min/Max ₹) and rating filters.
- **Dynamic Sorting**: Sort hotels by rating (high-to-low / low-to-high), price, or alphabetical names.
- **Pagination**: Grid handles pagination smoothly, displaying current results counts.

### 2. Immersive Detailed view
- **Image Carousel**: Cycle through the hotel's high-definition photo gallery.
- **Luxury Amenities**: Highlights inclusion of WiFi, Pool, Gym, and breakfast.
- **Guest Reviews**: Generates rating-specific, realistic reviews to mimic real customer feedback.

### 3. Multi-Step Booking Wizard
- **Step 1 (Dates & Category)**: Check-in/out selectors, guests drop-down, and room types (Standard, Deluxe, Suite) with price multipliers. Auto-calculates nights and taxes (18% GST).
- **Step 2 (Mock Checkout)**: Fields for mock card details (number formatting, cardholder name, expiry, cvv).
- **Step 3 (Success confirmation)**: Displays a gorgeous booking receipt, pulsing confirmation badge, and booking ID.

### 4. Admin CRUD Console
- **Add New Hotels**: Set name, city, price, rating, description, thumbnail, and gallery URLs.
- **Edit Existing Hotels**: Pre-fills the modal form to modify any property.
- **Delete Hotels**: Full DELETE requests integrated with confirmation dialogues.
- **Search & Pagination**: Search through the admin inventory table directly.

### 5. My Bookings & Shortlist Tab
- **Shortlist/Favorites**: Bookmark properties (stored fully in local state so you can see details offline).
- **Booking History**: Track all your confirmed mock reservations, review pricing details, and cancel stays.
- **Theme Switcher**: Fluid, smooth transitions between light and dark modes.

---

## 🛠️ Project Structure

```
assignment-2/
├── package.json          # Node dependencies (React, Vite, Lucide-React)
├── vite.config.js       # Vite configuration with React Plugin
├── index.html           # Document template, SEO keywords, Google Fonts
├── README.md            # Setup and user guide
└── src/
    ├── main.jsx         # App rendering mount point
    ├── App.jsx          # Root page routing, global state, toast systems
    ├── index.css        # Main stylesheet: CSS variables, themes, keyframes
    ├── hooks/
    │   └── useLocalStorage.js # Local storage synchronization hook
    ├── services/
    │   └── api.js       # Fetch library wrapper for Demo Hotels API
    ├── components/
    │   ├── Navbar.jsx       # Header navigation and theme toggle
    │   ├── FilterBar.jsx    # Search, city selectors, slider bounds
    │   ├── HotelGrid.jsx    # Flex grid, shimmer loaders, pagination
    │   ├── HotelCard.jsx    # Individual cards, click actions, favorites
    │   ├── HotelModal.jsx   # Detail modal, slider, reviews, form loader
    │   ├── BookingForm.jsx  # Stepped booking wizard, costs calculator
    │   ├── AdminPanel.jsx   # Admin listing grid, edit/creation modals
    │   └── Toast.jsx        # Notification alert system
    └── styles/
        └── Main.css     # Component layouts, table, and toast CSS rules
```

---

## 🚀 Getting Started

Follow these steps to run the project locally on your machine.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18 or higher is recommended).

### Installation

1. Navigate to the project directory:
   ```bash
   cd "assignment-2"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

The application will run locally, typically at [http://localhost:3000](http://localhost:3000).

### Building for Production
To build the application for hosting:
```bash
npm run build
```
The optimized bundle will be created inside the `dist/` directory.

---

## 🖥️ UX Highlights & Styling Details
- **Theme Variables**: Utilizes CSS custom properties (`--bg-primary`, `--text-primary`, `--accent-primary`) that instantly update when switching light/dark mode.
- **Glassmorphism**: Headers, cards, and modal backdrops utilize `backdrop-filter: blur(12px)` and transparent borders for a sleek premium feel.
- **Shimmer Skeletons**: Grid displays matching placeholder cards while loading, keeping the layout steady.
- **Toast Notifications**: Interactive popup notifications warn users of connection issues, check out updates, and deletion success.
