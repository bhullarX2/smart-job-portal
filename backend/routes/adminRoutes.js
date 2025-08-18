import express from 'express';
import { adminAuth, requirePermission } from '../middleware/adminAuth.js';
import {
  getAdminStats,
  getAllUsers,
  getUserDetails,
  createUser,
  deleteUser,
  getAllJobs,
  deleteJob,
  updateJobStatus,
  getAllApplications,
  deleteApplication,
  getAllCompanies,
  createCompany,
  updateCompany,
  deleteCompany
} from '../controllers/adminController.js';

const router = express.Router();

// Apply admin authentication to all routes
router.use(adminAuth);

// Dashboard Statistics
router.get('/stats', getAdminStats);

// User Management
router.get('/users', requirePermission('userManagement'), getAllUsers);
router.get('/users/:userId', requirePermission('userManagement'), getUserDetails);
router.post('/users', requirePermission('userManagement'), createUser);
router.delete('/users/:userId', requirePermission('userManagement'), deleteUser);

// Job Management
router.get('/jobs', requirePermission('jobManagement'), getAllJobs);
router.delete('/jobs/:jobId', requirePermission('jobManagement'), deleteJob);
router.patch('/jobs/:jobId/status', requirePermission('jobManagement'), updateJobStatus);

// Application Management
router.get('/applications', requirePermission('applicationManagement'), getAllApplications);
router.delete('/jobs/:jobId/applications/:applicationId', requirePermission('applicationManagement'), deleteApplication);

// Company Management
router.get('/companies', requirePermission('companyManagement'), getAllCompanies);
router.post('/companies', requirePermission('companyManagement'), createCompany);
router.put('/companies/:id', requirePermission('companyManagement'), updateCompany);
router.delete('/companies/:id', requirePermission('companyManagement'), deleteCompany);

export default router;
