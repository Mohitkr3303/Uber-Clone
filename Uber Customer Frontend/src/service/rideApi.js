import axios from "axios";

const API_BASE_URL = "https://ride-app-backend-uydz.onrender.com/api/v1/Rider"; // Adjust to your API URL

// Get active ride
export const getActiveRideAPI = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/getActiveRide`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get ride history
export const getRideHistoryAPI = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/getRideHistory`, {
      withCredentials: true, 
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get ride details
export const getRideDetailsAPI = async (locationId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/getRideDetails/${locationId}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Rate and feedback driver
export const rateFeedbackDriverAPI = async (rideId, data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/rating/user-rate-driver/${rideId}`, data, {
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

// Rate and feedback driver
export const cancelRideAPI = async (rideId) => {
  try {
    const response = await axios.patch(`${API_BASE_URL}/cancelRide/${rideId}`, {}, {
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