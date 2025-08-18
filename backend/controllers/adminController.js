import { UserDB, JobDB, CompanyDB } from '../database.js';
import bcrypt from 'bcryptjs';

// Get admin dashboard statistics
export const getAdminStats = async (req, res) => {
  try {
    const users = await UserDB.findAll();
    const jobs = await JobDB.findAll();
    const companies = await CompanyDB.getAll();

    // Calculate statistics
    const totalUsers = users.length;
    const jobSeekers = users.filter(u => u.role === 'job_seeker').length;
    const employers = users.filter(u => u.role === 'employer').length;
    const admins = users.filter(u => u.role === 'admin').length;
    
    const totalJobs = jobs.length;
    const activeJobs = jobs.filter(j => j.status === 'active').length;
    const pausedJobs = jobs.filter(j => j.status === 'paused').length;
    const closedJobs = jobs.filter(j => j.status === 'closed').length;
    
    const totalCompanies = companies.length;
    
    // Calculate total applications
    const totalApplications = jobs.reduce((total, job) => {
      return total + (job.applications ? job.applications.length : 0);
    }, 0);

    // Recent activity (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentUsers = users.filter(u => new Date(u.createdAt) > sevenDaysAgo).length;
    const recentJobs = jobs.filter(j => new Date(j.createdAt) > sevenDaysAgo).length;
    const recentApplications = jobs.reduce((total, job) => {
      if (!job.applications) return total;
      const recentApps = job.applications.filter(app => 
        new Date(app.appliedAt) > sevenDaysAgo
      );
      return total + recentApps.length;
    }, 0);

    // Top employers by job count
    const employerJobCounts = {};
    jobs.forEach(job => {
      if (job.employerId) {
        employerJobCounts[job.employerId] = (employerJobCounts[job.employerId] || 0) + 1;
      }
    });

    const topEmployers = Object.entries(employerJobCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([employerId, count]) => {
        const employer = users.find(u => u.id === employerId);
        return {
          id: employerId,
          name: employer ? employer.fullName : 'Unknown',
          email: employer ? employer.email : 'Unknown',
          jobCount: count
        };
      });

    // Popular jobs by application count
    const popularJobs = jobs
      .map(job => ({
        id: job.id,
        title: job.title,
        company: job.company,
        applicationCount: job.applications ? job.applications.length : 0,
        status: job.status
      }))
      .sort((a, b) => b.applicationCount - a.applicationCount)
      .slice(0, 5);

    const stats = {
      users: {
        total: totalUsers,
        jobSeekers,
        employers,
        admins,
        recent: recentUsers
      },
      jobs: {
        total: totalJobs,
        active: activeJobs,
        paused: pausedJobs,
        closed: closedJobs,
        recent: recentJobs
      },
      applications: {
        total: totalApplications,
        recent: recentApplications
      },
      companies: {
        total: totalCompanies
      },
      topEmployers,
      popularJobs
    };

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Error getting admin stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching admin statistics'
    });
  }
};

// Get all users with pagination and filtering
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, search, status } = req.query;
    const users = await UserDB.findAll();
    const jobs = await JobDB.findAll();

    let filteredUsers = users;

    // Filter by role
    if (role && role !== 'all') {
      filteredUsers = filteredUsers.filter(u => u.role === role);
    }

    // Filter by status
    if (status && status !== 'all') {
      filteredUsers = filteredUsers.filter(u => u.isActive === (status === 'active'));
    }

    // Search functionality
    if (search) {
      const searchLower = search.toLowerCase();
      filteredUsers = filteredUsers.filter(u => 
        u.fullName?.toLowerCase().includes(searchLower) ||
        u.email?.toLowerCase().includes(searchLower) ||
        u.phone?.includes(search)
      );
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

    // Add additional info for each user
    const enhancedUsers = paginatedUsers.map(user => {
      const userInfo = {
        ...user,
        password: undefined // Remove password from response
      };

      // Add job count for employers
      if (user.role === 'employer') {
        userInfo.jobCount = jobs.filter(j => j.employerId === user.id).length;
      }

      // Add application count for job seekers
      if (user.role === 'job_seeker') {
        userInfo.applicationCount = jobs.reduce((total, job) => {
          if (job.applications) {
            return total + job.applications.filter(app => app.applicant === user.id).length;
          }
          return total;
        }, 0);
      }

      return userInfo;
    });

    res.json({
      success: true,
      data: {
        users: enhancedUsers,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(filteredUsers.length / limit),
          totalUsers: filteredUsers.length,
          usersPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Error getting all users:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users'
    });
  }
};

// Get user details by ID
export const getUserDetails = async (req, res) => {
  try {
    const { userId } = req.params;
    const users = await UserDB.findAll();
    const jobs = await JobDB.findAll();

    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userDetails = {
      ...user,
      password: undefined
    };

    // Add job-related information
    if (user.role === 'employer') {
      const userJobs = jobs.filter(j => j.employerId === userId);
      userDetails.jobs = userJobs.map(job => ({
        id: job.id,
        title: job.title,
        status: job.status,
        createdAt: job.createdAt,
        applicationCount: job.applications ? job.applications.length : 0
      }));
    }

    if (user.role === 'job_seeker') {
      const userApplications = [];
      jobs.forEach(job => {
        if (job.applications) {
          const userApps = job.applications.filter(app => app.applicant === userId);
          userApps.forEach(app => {
            userApplications.push({
              jobId: job.id,
              jobTitle: job.title,
              company: job.company,
              appliedAt: app.appliedAt,
              status: app.status
            });
          });
        }
      });
      userDetails.applications = userApplications;
    }

    res.json({
      success: true,
      data: userDetails
    });

  } catch (error) {
    console.error('Error getting user details:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user details'
    });
  }
};

// Create new user (admin can create job seekers and employers)
export const createUser = async (req, res) => {
  try {
    const { fullName, email, password, role, phone, ...otherData } = req.body;

    // Validation
    if (!fullName || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, password, and role are required'
      });
    }

    if (!['job_seeker', 'employer'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either job_seeker or employer'
      });
    }

    // Check if email already exists
    const existingUser = await UserDB.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create new user using database abstraction
    const newUser = await UserDB.create({
      fullName,
      email,
      password,
      phone: phone || '',
      role,
      isActive: true,
      emailVerified: false,
      profile: {
        bio: '',
        location: '',
        skills: [],
        experience: '',
        education: '',
        linkedin: '',
        github: '',
        resume: ''
      },
      ...otherData
    });

    // Return user without password
    const { password: _, ...userResponse } = newUser;

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: userResponse
    });

  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating user'
    });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const users = await UserDB.findAll();
    const jobs = await JobDB.findAll();

    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent admin from deleting themselves
    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete admin user'
      });
    }

    // If user is employer, handle their jobs
    if (user.role === 'employer') {
      // Update jobs to remove employer association
      for (const job of jobs) {
        if (job.employerId === userId) {
          await JobDB.update(job.id, { employerId: null, status: 'paused' });
        }
      }
    }

    // If user is job seeker, remove their applications
    if (user.role === 'job_seeker') {
      for (const job of jobs) {
        if (job.applications) {
          const updatedApplications = job.applications.filter(app => app.applicant !== userId);
          await JobDB.update(job.id, { applications: updatedApplications });
        }
      }
    }

    // Delete user
    await UserDB.delete(userId);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user'
    });
  }
};

// Get all jobs with filtering and pagination
export const getAllJobs = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search, employerId } = req.query;
    const jobs = await JobDB.findAll();
    const users = await UserDB.findAll();

    let filteredJobs = jobs;

    // Filter by status
    if (status && status !== 'all') {
      filteredJobs = filteredJobs.filter(j => j.status === status);
    }

    // Filter by employer
    if (employerId) {
      filteredJobs = filteredJobs.filter(j => j.employerId === employerId);
    }

    // Search functionality
    if (search) {
      const searchLower = search.toLowerCase();
      filteredJobs = filteredJobs.filter(j => 
        j.title?.toLowerCase().includes(searchLower) ||
        j.company?.toLowerCase().includes(searchLower) ||
        j.description?.toLowerCase().includes(searchLower)
      );
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedJobs = filteredJobs.slice(startIndex, endIndex);

    // Enhance jobs with additional information
    const enhancedJobs = paginatedJobs.map(job => {
      const employer = users.find(u => u.id === job.employerId);
      return {
        ...job,
        employerName: employer ? employer.fullName : 'Unknown',
        employerEmail: employer ? employer.email : 'Unknown',
        applicationCount: job.applications ? job.applications.length : 0
      };
    });

    res.json({
      success: true,
      data: {
        jobs: enhancedJobs,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(filteredJobs.length / limit),
          totalJobs: filteredJobs.length,
          jobsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Error getting all jobs:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching jobs'
    });
  }
};

// Delete job
export const deleteJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    
    const job = await JobDB.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    await JobDB.delete(jobId);

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting job'
    });
  }
};

// Update job status
export const updateJobStatus = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { status } = req.body;

    if (!['active', 'paused', 'closed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be active, paused, or closed'
      });
    }

    const job = await JobDB.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    const updatedJob = await JobDB.update(jobId, { 
      status,
      updatedAt: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Job status updated successfully',
      data: updatedJob
    });

  } catch (error) {
    console.error('Error updating job status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating job status'
    });
  }
};

// Get all applications with filtering
export const getAllApplications = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, jobId, applicantId } = req.query;
    const jobs = await JobDB.findAll();
    const users = await UserDB.findAll();

    // Collect all applications from all jobs
    let allApplications = [];
    jobs.forEach(job => {
      if (job.applications) {
        job.applications.forEach(app => {
          allApplications.push({
            ...app,
            jobId: job.id,
            jobTitle: job.title,
            company: job.company,
            employerId: job.employerId
          });
        });
      }
    });

    // Filter applications
    if (status && status !== 'all') {
      allApplications = allApplications.filter(app => app.status === status);
    }

    if (jobId) {
      allApplications = allApplications.filter(app => app.jobId === jobId);
    }

    if (applicantId) {
      allApplications = allApplications.filter(app => app.applicant === applicantId);
    }

    // Sort by application date (newest first)
    allApplications.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedApplications = allApplications.slice(startIndex, endIndex);

    // Enhance applications with user information
    const enhancedApplications = paginatedApplications.map(app => {
      const applicant = users.find(u => u.id === app.applicant);
      const employer = users.find(u => u.id === app.employerId);
      
      return {
        ...app,
        applicantName: applicant ? applicant.fullName : 'Unknown',
        applicantEmail: applicant ? applicant.email : 'Unknown',
        employerName: employer ? employer.fullName : 'Unknown',
        employerEmail: employer ? employer.email : 'Unknown'
      };
    });

    res.json({
      success: true,
      data: {
        applications: enhancedApplications,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(allApplications.length / limit),
          totalApplications: allApplications.length,
          applicationsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Error getting all applications:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching applications'
    });
  }
};

// Delete application
export const deleteApplication = async (req, res) => {
  try {
    const { jobId, applicationId } = req.params;
    
    const job = await JobDB.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (!job.applications) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    const appIndex = job.applications.findIndex(app => app.id === applicationId);
    if (appIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    const updatedApplications = job.applications.filter(app => app.id !== applicationId);
    await JobDB.update(jobId, { applications: updatedApplications });

    res.json({
      success: true,
      message: 'Application deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting application:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting application'
    });
  }
};

// Get all companies
export const getAllCompanies = async (req, res) => {
  try {
    const companies = await CompanyDB.getAll();
    const jobs = await JobDB.findAll();
    const users = await UserDB.findAll();

    // Enhance companies with job and employer information
    const enhancedCompanies = companies.map(company => {
      // Jobs can have either company ID or company name
      const companyJobs = jobs.filter(j => 
        j.company === company.id || j.company === company.name
      );
      
      const employers = users.filter(u => 
        u.role === 'employer' && 
        companyJobs.some(j => j.employer === u.id || j.employerId === u.id)
      );

      return {
        ...company,
        jobCount: companyJobs.length,
        activeJobs: companyJobs.filter(j => j.status === 'active').length,
        employers: employers.map(e => ({
          id: e.id,
          name: e.fullName,
          email: e.email
        }))
      };
    });

    res.json({
      success: true,
      data: enhancedCompanies
    });

  } catch (error) {
    console.error('Error getting all companies:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching companies'
    });
  }
};

// Create company (Admin only)
export const createCompany = async (req, res) => {
  try {
    const companyData = {
      ...req.body,
      owner: req.user.id, // Admin becomes the owner
      status: 'active',
      totalJobs: 0,
      activeJobs: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const company = await CompanyDB.create(companyData);

    res.status(201).json({
      success: true,
      message: 'Company created successfully',
      data: company
    });
  } catch (error) {
    console.error('Error creating company:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating company',
      error: error.message
    });
  }
};

// Update company (Admin only)
export const updateCompany = async (req, res) => {
  try {
    const company = await CompanyDB.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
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
    console.error('Error updating company:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating company',
      error: error.message
    });
  }
};

// Delete company (Admin only)
export const deleteCompany = async (req, res) => {
  try {
    const company = await CompanyDB.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    await CompanyDB.delete(req.params.id);

    res.json({
      success: true,
      message: 'Company deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting company:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting company',
      error: error.message
    });
  }
};
