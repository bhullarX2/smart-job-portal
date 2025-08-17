import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api/v1';

// Create axios instance with auth token
const createAuthInstance = () => {
  const token = localStorage.getItem('token');
  return axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
};

// Get user by ID (for viewing applicant profiles)
export const getUserById = async (userId) => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.get(`/user/profile/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
};

// Get current user profile
export const getCurrentUser = async () => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.get('/users/profile');
    return response.data;
  } catch (error) {
    console.error('Error fetching current user:', error);
    throw error;
  }
};

// Update user profile
export const updateUserProfile = async (profileData) => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.put('/users/profile', profileData);
    return response.data;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
}; 