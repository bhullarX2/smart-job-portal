import express from 'express';
const router = express.Router();
import jobRecommendationService from '../services/jobRecommendationService.js';
import { auth as authMiddleware } from '../middleware/auth.js';

// Get recommended jobs for the authenticated user
router.get('/jobs', authMiddleware, async (req, res) => {
  try {
    const { limit = 10, minMatch = 15 } = req.query;
    const userId = req.user.id;

    const recommendations = await jobRecommendationService.getRecommendedJobs(
      userId,
      parseInt(limit),
      parseInt(minMatch)
    );

    res.json({
      success: true,
      data: recommendations
    });
  } catch (error) {
    console.error('Error in recommendations route:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get job recommendations',
      error: error.message
    });
  }
});

// Get match details for a specific job
router.get('/jobs/:jobId/match', authMiddleware, async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const matchDetails = await jobRecommendationService.getJobMatchDetails(userId, jobId);

    res.json({
      success: true,
      data: matchDetails
    });
  } catch (error) {
    console.error('Error getting job match details:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get job match details',
      error: error.message
    });
  }
});

// Search jobs with filters and get personalized results
router.get('/jobs/search', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const filters = {
      keyword: req.query.keyword,
      location: req.query.location,
      jobType: req.query.jobType,
      experienceLevel: req.query.experienceLevel
    };

    // Remove undefined filters
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    const searchResults = await jobRecommendationService.searchJobs(userId, filters);

    res.json({
      success: true,
      data: searchResults
    });
  } catch (error) {
    console.error('Error searching jobs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search jobs',
      error: error.message
    });
  }
});

// Get skill gap analysis for a specific job
router.get('/jobs/:jobId/skill-gap', authMiddleware, async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const matchDetails = await jobRecommendationService.getJobMatchDetails(userId, jobId);

    res.json({
      success: true,
      data: {
        skillGap: matchDetails.skillGap,
        recommendations: matchDetails.recommendations,
        matchScore: matchDetails.matchScore
      }
    });
  } catch (error) {
    console.error('Error getting skill gap analysis:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get skill gap analysis',
      error: error.message
    });
  }
});

export default router; 