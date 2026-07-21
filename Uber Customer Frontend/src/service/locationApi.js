import axios from "axios";

const API_BASE_URL = "https://ride-app-backend-uydz.onrender.com/api/v1/Rider"; // Adjust to your API URL

// Get all saved locations
export const getSavedLocationsAPI = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/get-address`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Add new saved location
export const addSavedLocationAPI = async (locationData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/saved-address`, locationData, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Update saved location
export const updateSavedLocationAPI = async (locationId, locationData) => {
  try {
    const response = await axios.patch(`${API_BASE_URL}/update-address/${locationId}`, locationData, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Delete saved location
export const deleteSavedLocationAPI = async (locationId) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/delete-address/${locationId}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};