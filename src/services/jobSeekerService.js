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

// Get all available jobs
export const getAllJobs = async () => {
  try {
    console.log('🔍 Fetching all jobs from:', `${API_BASE_URL}/jobs`);
    const response = await axios.get(`${API_BASE_URL}/jobs`);
    console.log('✅ Jobs fetched successfully:', response.data.success);
    console.log('📊 Number of jobs:', response.data.data?.length || 0);
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching jobs:', error);
    console.error('Error details:', error.response?.data || error.message);
    throw error;
  }
};

// Get all jobs with search filters
export const searchJobs = async (filters = {}) => {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await axios.get(`${API_BASE_URL}/jobs?${queryParams}`);
    return response.data;
  } catch (error) {
    console.error('Error searching jobs:', error);
    throw error;
  }
};

// Apply for a job
export const applyForJob = async (jobId, applicationData) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.post(`${API_BASE_URL}/jobs/${jobId}/apply`, applicationData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error applying for job:', error);
    throw error;
  }
};

// Get user's applications
export const getUserApplications = async () => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.get('/user/applications');
    return response.data;
  } catch (error) {
    console.error('Error fetching applications:', error);
    throw error;
  }
};

// Get job details by ID
export const getJobById = async (jobId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/jobs/${jobId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching job details:', error);
    throw error;
  }
}; 