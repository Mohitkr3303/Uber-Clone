import axios from "axios";

const API_BASE_URL = "https://ride-app-backend-uydz.onrender.com/api/v1/Rider";  // Adjust to your API URL

// CREATE new payment method (NEW CONTROLLER)
export const createPaymentMethodAPI = async (paymentData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/createPaymentMethod`, paymentData, {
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

// Get all payment methods
export const getPaymentMethodsAPI = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/payment-methods`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Add/Update payment method
export const updatePaymentMethodAPI = async (paymentData,id) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/payment-method/${id}`, paymentData, {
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

// Remove payment method
export const removePaymentMethodAPI = async (locationId) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/remove-method/${locationId}`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get transaction history
export const getTransactionHistoryAPI = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/getRideHistory`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};