import express from 'express';
import { getUserRecommendations, getJobMatch, getSkillGapAnalysis, getCacheStats, clearCache } from '../controllers/recommendationController.js';
import { auth, authorize } from '../middleware/auth.js';

const router = express.Router();

// Get recommended jobs for the authenticated user
router.get('/jobs', auth, authorize('job_seeker'), getUserRecommendations);

// Get match details for a specific job
router.get('/jobs/:jobId/match', auth, authorize('job_seeker'), getJobMatch);

// Get skill gap analysis for a specific job
router.get('/jobs/:jobId/skill-gap', auth, authorize('job_seeker'), getSkillGapAnalysis);

// Get cache statistics (admin only)
router.get('/cache/stats', auth, authorize('admin'), getCacheStats);

// Clear all caches (admin only)
router.delete('/cache', auth, authorize('admin'), clearCache);

export default router; 