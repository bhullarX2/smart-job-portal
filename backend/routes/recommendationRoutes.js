import express from 'express';
import { getUserRecommendations, getJobMatch, getSkillGapAnalysis } from '../controllers/recommendationController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();

// Get recommended jobs for the authenticated user
router.get('/jobs', auth, authorize('job_seeker'), getUserRecommendations);

// Get match details for a specific job
router.get('/jobs/:jobId/match', auth, authorize('job_seeker'), getJobMatch);

// Get skill gap analysis for a specific job
router.get('/jobs/:jobId/skill-gap', auth, authorize('job_seeker'), getSkillGapAnalysis);

export default router; 