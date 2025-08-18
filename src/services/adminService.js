import axios from 'axios';

const API_BASE = 'http://localhost:5001/api/v1';

// Create authenticated axios instance for admin
const createAdminInstance = () => {
  const token = localStorage.getItem('token');
  return axios.create({
    baseURL: API_BASE,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
};

// Dashboard Statistics
export const getAdminStats = async () => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.get('/admin/stats');
    return response.data;
  } catch (error) {
    throw error;
  }
};

// User Management
export const getAllUsers = async (params = {}) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.get('/admin/users', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getUserDetails = async (userId) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.get(`/admin/users/${userId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createUser = async (userData) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.post('/admin/users', userData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteUser = async (userId) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.delete(`/admin/users/${userId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Job Management
export const getAllJobs = async (params = {}) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.get('/admin/jobs', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteJob = async (jobId) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.delete(`/admin/jobs/${jobId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateJobStatus = async (jobId, status) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.patch(`/admin/jobs/${jobId}/status`, { status });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Application Management
export const getAllApplications = async (params = {}) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.get('/admin/applications', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteApplication = async (jobId, applicationId) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.delete(`/admin/jobs/${jobId}/applications/${applicationId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Company Management
export const getAllCompanies = async () => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.get('/admin/companies');
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createCompany = async (companyData) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.post('/admin/companies', companyData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateCompany = async (companyId, companyData) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.put(`/admin/companies/${companyId}`, companyData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteCompany = async (companyId) => {
  try {
    const adminInstance = createAdminInstance();
    const response = await adminInstance.delete(`/admin/companies/${companyId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
