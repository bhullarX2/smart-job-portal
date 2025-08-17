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

// Get user's companies
export const getUserCompanies = async () => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.get('/companies/user/companies');
    return response.data;
  } catch (error) {
    console.error('Error fetching user companies:', error);
    throw error;
  }
};

// Create a new company
export const createCompany = async (companyData) => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.post('/companies', companyData);
    return response.data;
  } catch (error) {
    console.error('Error creating company:', error);
    throw error;
  }
};

// Update a company
export const updateCompany = async (companyId, companyData) => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.put(`/companies/${companyId}`, companyData);
    return response.data;
  } catch (error) {
    console.error('Error updating company:', error);
    throw error;
  }
};

// Delete a company
export const deleteCompany = async (companyId) => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.delete(`/companies/${companyId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting company:', error);
    throw error;
  }
};

// Get company by ID
export const getCompanyById = async (companyId) => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.get(`/companies/${companyId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching company:', error);
    throw error;
  }
}; 