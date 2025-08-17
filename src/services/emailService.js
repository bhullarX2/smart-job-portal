import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api/v1';

// Create authenticated axios instance
const createAuthInstance = () => {
  const token = localStorage.getItem('token');
  return axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    }
  });
};

// Send job recommendations email to user
export const sendJobRecommendationsEmail = async (limit = 10) => {
  try {
    const api = createAuthInstance();
    const response = await api.post('/jobs/send-recommendations-email', null, {
      params: { limit }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error sending job recommendations email:', error);
    throw error;
  }
};

// Test email service
export const testEmailService = async (testEmail) => {
  try {
    const api = createAuthInstance();
    const response = await api.post('/user/test-email', { email: testEmail });
    
    return response.data;
  } catch (error) {
    console.error('Error testing email service:', error);
    throw error;
  }
};
