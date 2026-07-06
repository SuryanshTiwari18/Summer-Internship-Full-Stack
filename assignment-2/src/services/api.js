const BASE_URL = 'https://demohotelsapi.pythonanywhere.com/hotels/';

/**
 * Helper to build query parameters string.
 */
function buildQueryParams(params = {}) {
  const query = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, value);
    }
  });

  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
}

export const api = {
  /**
   * Fetch all hotels with filters.
   */
  async getHotels(params = {}) {
    try {
      const queryStr = buildQueryParams(params);
      const response = await fetch(`${BASE_URL}${queryStr}`);
      
      if (!response.ok) {
        throw new Error(`Error fetching hotels: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data; // returns { status, count, returned, message, data: [...] }
    } catch (error) {
      console.error('getHotels error:', error);
      throw error;
    }
  },

  /**
   * Fetch a single hotel by ID.
   */
  async getHotelById(id) {
    try {
      // Ensure trailing slash for DRF endpoints
      const response = await fetch(`${BASE_URL}${id}/`);
      
      if (!response.ok) {
        throw new Error(`Error fetching hotel details: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data; // returns { status, message, data: { ... } }
    } catch (error) {
      console.error(`getHotelById error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Create a new hotel.
   */
  async createHotel(hotelData) {
    try {
      const response = await fetch(BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(hotelData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error creating hotel: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('createHotel error:', error);
      throw error;
    }
  },

  /**
   * Update an existing hotel (PUT).
   */
  async updateHotel(id, hotelData) {
    try {
      const response = await fetch(`${BASE_URL}${id}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(hotelData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error updating hotel: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`updateHotel error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Delete a hotel by ID.
   */
  async deleteHotel(id) {
    try {
      const response = await fetch(`${BASE_URL}${id}/`, {
        method: 'DELETE',
      });

      // DRF delete endpoints often return 204 No Content
      if (response.status === 204) {
        return { status: 204, message: 'Hotel deleted successfully' };
      }

      if (!response.ok) {
        throw new Error(`Error deleting hotel: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`deleteHotel error (ID: ${id}):`, error);
      throw error;
    }
  }
};
