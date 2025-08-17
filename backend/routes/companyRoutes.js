import express from 'express';
const router = express.Router();
import companyController from '../controllers/companyController.js';
import { auth, authorize } from '../middleware/auth.js';

// Public routes
router.get('/', companyController.getCompanies);

// User-specific routes (must come before /:id routes)
router.get('/owner/companies', auth, authorize('employer', 'admin'), companyController.getOwnerCompanies);
router.get('/user/companies', auth, authorize('employer', 'admin'), companyController.getUserCompanies);

// Company-specific routes
router.get('/:id', companyController.getCompanyById);
router.get('/:id/jobs', companyController.getCompanyJobs);
router.post('/', auth, authorize('employer', 'admin'), companyController.createCompany);
router.put('/:id', auth, authorize('employer', 'admin'), companyController.updateCompany);
router.delete('/:id', auth, authorize('employer', 'admin'), companyController.deleteCompany);

export default router; 