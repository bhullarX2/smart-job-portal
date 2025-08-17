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

// Get recommended jobs for the current user
export const getRecommendedJobs = async (limit = 10, minMatch = 15) => {
  try {
    const api = createAuthInstance();
    const response = await api.get(`/recommendations/jobs?limit=${limit}&minMatch=${minMatch}`);
    console.log('API Response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching recommended jobs:', error);
    throw error;
  }
};

// Get match details for a specific job
export const getJobMatchDetails = async (jobId) => {
  try {
    const api = createAuthInstance();
    const response = await api.get(`/recommendations/jobs/${jobId}/match`);
    return response.data;
  } catch (error) {
    console.error('Error fetching job match details:', error);
    throw error;
  }
};

// Search jobs with filters and get personalized results
export const searchJobsWithFilters = async (filters = {}) => {
  try {
    const api = createAuthInstance();
    const queryParams = new URLSearchParams(filters).toString();
    const response = await api.get(`/recommendations/jobs/search?${queryParams}`);
    return response.data;
  } catch (error) {
    console.error('Error searching jobs:', error);
    throw error;
  }
};

// Get skill gap analysis for a specific job
export const getSkillGapAnalysis = async (jobId) => {
  try {
    const api = createAuthInstance();
    const response = await api.get(`/recommendations/jobs/${jobId}/skill-gap`);
    return response.data;
  } catch (error) {
    console.error('Error fetching skill gap analysis:', error);
    throw error;
  }
}; 