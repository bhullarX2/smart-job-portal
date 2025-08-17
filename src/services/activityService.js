import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api/v1';

const createAuthInstance = () => {
  const token = localStorage.getItem('token');
  return axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
};

// Get user activities
export const getUserActivities = async (limit = 20, unreadOnly = false) => {
  try {
    const instance = createAuthInstance();
    const response = await instance.get('/activities', {
      params: { limit, unreadOnly }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching user activities:', error);
    throw error;
  }
};

// Mark activity as read
export const markActivityAsRead = async (activityId) => {
  try {
    const instance = createAuthInstance();
    const response = await instance.put(`/activities/${activityId}/read`);
    return response.data;
  } catch (error) {
    console.error('Error marking activity as read:', error);
    throw error;
  }
};

// Mark all activities as read
export const markAllActivitiesAsRead = async () => {
  try {
    const instance = createAuthInstance();
    const response = await instance.put('/activities/mark-all-read');
    return response.data;
  } catch (error) {
    console.error('Error marking all activities as read:', error);
    throw error;
  }
};

// Get unread count
export const getUnreadCount = async () => {
  try {
    const instance = createAuthInstance();
    const response = await instance.get('/activities/unread-count');
    return response.data;
  } catch (error) {
    console.error('Error getting unread count:', error);
    throw error;
  }
};
