import express from 'express';
const router = express.Router();
import userController from '../controllers/userController.js';
import { auth, authorize } from '../middleware/auth.js';

// Public routes
router.post('/register', userController.register);
router.post('/login', userController.login);
router.get('/profile/:id', userController.getUserById);

// Forgot password routes
router.post('/forgot-password', userController.forgotPassword);
router.post('/reset-password', userController.resetPassword);
router.post('/verify-reset-token', userController.verifyResetToken);

// Protected routes
router.get('/profile', auth, userController.getProfile);
router.put('/profile', auth, userController.updateProfile);
router.put('/change-password', auth, userController.changePassword);
router.get('/applications', auth, authorize('job_seeker'), userController.getUserApplications);
router.delete('/account', auth, userController.deleteAccount);

export default router; 