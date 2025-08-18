import { CompanyDB, JobDB } from '../database.js';

// Create Company
const createCompany = async (req, res) => {
  try {
    console.log('=== CREATE COMPANY ===');
    console.log('User ID from req.user.id:', req.user.id);
    console.log('User object:', req.user);
    console.log('Request body:', req.body);
    
    const companyData = {
      ...req.body,
      owner: req.user.id,
      status: 'active',
      totalJobs: 0,
      activeJobs: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    console.log('Company data to be created:', companyData);
    const company = await CompanyDB.create(companyData);
    console.log('Company created successfully:', company);

    res.status(201).json({
      success: true,
      message: 'Company created successfully',
      data: company
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get All Companies
const getCompanies = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      industry,
      size,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    let companies = await CompanyDB.getAll();
    
    // Filter by status
    companies = companies.filter(company => company.status === 'active');

    // Search filter
    if (search) {
      companies = companies.filter(company => 
        company.name.toLowerCase().includes(search.toLowerCase()) ||
        company.description.toLowerCase().includes(search.toLowerCase()) ||
        company.industry.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Industry filter
    if (industry) {
      companies = companies.filter(company => company.industry === industry);
    }

    // Size filter
    if (size) {
      companies = companies.filter(company => company.size === size);
    }

    // Sort
    companies.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      if (sortOrder === 'desc') {
        return new Date(bValue) - new Date(aValue);
      }
      return new Date(aValue) - new Date(bValue);
    });

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedCompanies = companies.slice(startIndex, endIndex);

    const total = companies.length;

    res.json({
      success: true,
      data: paginatedCompanies,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalCompanies: total,
        hasNextPage: endIndex < total,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get Company by ID
const getCompanyById = async (req, res) => {
  try {
    const company = await CompanyDB.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Get recent jobs for this company
    const allJobs = await JobDB.getAll();
    const recentJobs = allJobs
      .filter(job => job.company === company.id && job.status === 'active')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map(job => ({
        id: job.id,
        title: job.title,
        location: job.location,
        jobType: job.jobType,
        salary: job.salary,
        deadline: job.deadline,
        createdAt: job.createdAt
      }));

    res.json({
      success: true,
      data: {
        company,
        recentJobs
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Update Company
const updateCompany = async (req, res) => {
  try {
    const company = await CompanyDB.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Check if user is the owner or admin
    if (company.owner !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this company'
      });
    }

    const updatedCompany = await CompanyDB.update(req.params.id, {
      ...req.body,
      updatedAt: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Company updated successfully',
      data: updatedCompany
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Delete Company
const deleteCompany = async (req, res) => {
  try {
    const company = await CompanyDB.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Check if user is the owner or admin
    if (company.owner !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this company'
      });
    }

    // Check if company has active jobs
    const allJobs = await JobDB.getAll();
    const activeJobs = allJobs.filter(job => job.company === company.id && job.status === 'active');
    if (activeJobs.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete company with active jobs'
      });
    }

    await CompanyDB.delete(req.params.id);

    res.json({
      success: true,
      message: 'Company deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get Companies by Owner
const getOwnerCompanies = async (req, res) => {
  try {
    const allCompanies = await CompanyDB.getAll();
    const companies = allCompanies
      .filter(company => company.owner === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      data: companies
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get User Companies (same as getOwnerCompanies but with different route)
const getUserCompanies = async (req, res) => {
  try {
    console.log('=== GET USER COMPANIES ===');
    console.log('User ID:', req.user.id);
    console.log('User object:', req.user);
    
    const allCompanies = await CompanyDB.getAll();
    console.log('All companies:', allCompanies);
    
    const companies = allCompanies
      .filter(company => company.owner === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    console.log('Filtered companies for user:', companies);
    console.log('Companies that match user ID:', companies.length);

    res.json({
      success: true,
      data: companies
    });
  } catch (error) {
    console.error('Error in getUserCompanies:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get Company Jobs
const getCompanyJobs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status = 'active'
    } = req.query;

    let jobs = await JobDB.getAll();
    
    // Filter by company
    jobs = jobs.filter(job => job.company === req.params.id);
    
    // Filter by status
    if (status !== 'all') {
      jobs = jobs.filter(job => job.status === status);
    }

    // Sort by creation date (newest first)
    jobs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedJobs = jobs.slice(startIndex, endIndex);

    const total = jobs.length;

    res.json({
      success: true,
      data: paginatedJobs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalJobs: total,
        hasNextPage: endIndex < total,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

export default {
  createCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany,
  getOwnerCompanies,
  getUserCompanies,
  getCompanyJobs
}; 