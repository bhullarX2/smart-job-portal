import express from 'express';
import activityController from '../controllers/activityController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();

// Get user activities (job seekers only)
router.get('/', auth, authorize('job_seeker'), activityController.getUserActivities);

// Mark activity as read
router.put('/:activityId/read', auth, authorize('job_seeker'), activityController.markActivityAsRead);

// Mark all activities as read
router.put('/mark-all-read', auth, authorize('job_seeker'), activityController.markAllActivitiesAsRead);

// Get unread count
router.get('/unread-count', auth, authorize('job_seeker'), activityController.getUnreadCount);

export default router;
