import { getRecommendedJobs, getJobMatchDetails, getSkillGapAnalysis } from '../services/recommendationService.js';
import { UserDB, JobDB } from '../database.js';
import recommendationCache from '../services/recommendationCache.js';

// Get recommended jobs for the authenticated user
export const getUserRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 10;
    const minMatch = parseInt(req.query.minMatch) || 0;

    console.log('🔍 Getting enhanced recommendations for user:', userId);

    // Check cache first
    const cachedRecommendations = recommendationCache.getUserRecommendations(userId, limit, minMatch);
    if (cachedRecommendations) {
      return res.json(cachedRecommendations);
    }

    // Read user data to get profile information
    const users = UserDB.getAll();
    const user = users.find(u => u.id === userId);
    
    if (!user) {
      console.log('❌ User not found:', userId);
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Read all jobs
    const allJobs = JobDB.findAll();
    const activeJobs = allJobs.filter(job => job.status === 'active' || !job.status);

    // Build job index if not already built
    if (recommendationCache.jobIndex.size === 0) {
      recommendationCache.buildJobIndex(activeJobs);
    }

    console.log('📊 Enhanced User Profile Data:');
    console.log('  - Skills:', user.skills || user.profile?.skills || []);
    console.log('  - Education:', user.education || []);
    console.log('  - Experience:', user.jobExperience || user.experience || []);
    console.log('  - Location:', user.location || user.profile?.location || 'Not specified');
    console.log('  - Seniority Level:', user.seniorityLevel || user.profile?.seniorityLevel || 'entry');
    console.log('  - Total Active Jobs:', activeJobs.length);

    // Get user profile data for recommendations
    const userProfile = {
      id: user.id,
      skills: user.skills || user.profile?.skills || [],
      experience: user.jobExperience || user.experience || [],
      education: user.education || [],
      location: user.location || user.profile?.location || '',
      preferredSalary: user.preferredSalary || user.profile?.preferredSalary || '',
      seniorityLevel: user.seniorityLevel || user.profile?.seniorityLevel || 'entry',
      preferences: user.preferences || {}
    };

    // Cache user profile
    recommendationCache.setUserProfile(userId, userProfile);

    // Use indexed search for better performance
    const candidateJobs = recommendationCache.findCandidateJobs(userProfile.skills, activeJobs);
    
    // Get recommendations using enhanced algorithm with candidate jobs
    const recommendations = getRecommendedJobs(userProfile, candidateJobs, limit);

    console.log('📋 Raw Enhanced Recommendations:', recommendations.length);

    // Filter by minimum match score if specified
    const filteredRecommendations = minMatch > 0 
      ? recommendations.filter(job => job.matchScore >= minMatch)
      : recommendations;

    console.log('✅ Final Filtered Recommendations:', filteredRecommendations.length);

    // Calculate profile completion stats
    const profileStats = {
      skillsCount: userProfile.skills.length,
      experienceCount: userProfile.experience.length,
      educationCount: userProfile.education.length,
      hasLocation: !!userProfile.location,
      hasSalaryPreference: !!userProfile.preferredSalary,
      seniorityLevel: userProfile.seniorityLevel,
      totalSections: 6,
      completedSections: [
        userProfile.skills.length > 0,
        userProfile.experience.length > 0,
        userProfile.education.length > 0,
        !!userProfile.location,
        !!userProfile.preferredSalary,
        !!userProfile.seniorityLevel
      ].filter(Boolean).length
    };

    // Prepare response
    const response = {
      success: true,
      data: filteredRecommendations,
      total: filteredRecommendations.length,
      userProfile: profileStats,
      recommendationCriteria: {
        description: "Enhanced job matching based on skills, education, experience, location, salary, and seniority level",
        criteria: [
          "High overall score (>= 25%)",
          "Good skill match (>= 30%) with decent overall score (>= 15%)",
          "Multiple sections match (>= 3) with overall score (>= 20%)",
          "Location match (>= 50%) with decent skills (>= 20%)"
        ],
        minMatchScore: 15,
        debugInfo: {
          totalJobs: activeJobs.length,
          candidateJobs: candidateJobs.length,
          userSkillsCount: userProfile.skills.length,
          userEducationCount: userProfile.education.length,
          userExperienceCount: userProfile.experience.length,
          userLocation: userProfile.location || 'Not specified',
          userSeniorityLevel: userProfile.seniorityLevel,
          cacheStats: recommendationCache.getCacheStats()
        }
      }
    };

    // Cache the response
    recommendationCache.setUserRecommendations(userId, limit, minMatch, response);

    // Log recommendation details for debugging
    if (filteredRecommendations.length > 0) {
      console.log('🎯 Top Enhanced Recommendations:');
      filteredRecommendations.slice(0, 3).forEach((job, index) => {
        console.log(`  ${index + 1}. ${job.title} at ${job.company} - Score: ${job.matchScore}%`);
        console.log(`     Skills: ${job.matchDetails.skillMatch}%, Education: ${job.matchDetails.educationMatch}%, Experience: ${job.matchDetails.experienceMatch}%`);
        console.log(`     Location: ${job.matchDetails.locationMatch}%, Salary: ${job.matchDetails.salaryMatch}%, Seniority: ${job.matchDetails.seniorityMatch}%`);
        console.log(`     Sections with matches: ${job.sectionsWithMatches}`);
      });
    } else {
      console.log('⚠️ No recommendations found. Possible reasons:');
      console.log('  - User profile is incomplete');
      console.log('  - No active jobs available');
      console.log('  - Job requirements don\'t match user profile');
      console.log('  - Matching criteria too strict');
      console.log('  - Location/salary preferences too restrictive');
    }

    res.json(response);

  } catch (error) {
    console.error('❌ Error in getUserRecommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get job recommendations',
      error: error.message
    });
  }
};

// Get match details for a specific job
export const getJobMatch = async (req, res) => {
  try {
    const userId = req.user.id;
    const jobId = req.params.jobId;

    console.log('🔍 Getting match details for job:', jobId, 'user:', userId);

    // Check cache first
    const cachedMatch = recommendationCache.getJobMatch(userId, jobId);
    if (cachedMatch) {
      return res.json(cachedMatch);
    }

    // Get user data
    const users = UserDB.getAll();
    const user = users.find(u => u.id === userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get job data
    const allJobs = JobDB.findAll();
    const job = allJobs.find(j => j.id === jobId);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Get user profile data (check cache first)
    let userProfile = recommendationCache.getUserProfile(userId);
    if (!userProfile) {
      userProfile = {
        id: user.id,
        skills: user.skills || user.profile?.skills || [],
        experience: user.jobExperience || user.experience || [],
        education: user.education || [],
        location: user.location || user.profile?.location || '',
        preferredSalary: user.preferredSalary || user.profile?.preferredSalary || '',
        seniorityLevel: user.seniorityLevel || user.profile?.seniorityLevel || 'entry',
        preferences: user.preferences || {}
      };
      recommendationCache.setUserProfile(userId, userProfile);
    }

    // Get detailed match analysis
    const matchDetails = getJobMatchDetails(userProfile, job);

    if (!matchDetails.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to calculate match details'
      });
    }

    // Cache the result
    recommendationCache.setJobMatch(userId, jobId, matchDetails);

    console.log('✅ Match details calculated successfully');
    console.log('   Overall Score:', matchDetails.data.overallScore);
    console.log('   Sections with matches:', matchDetails.data.sectionsWithMatches);

    res.json(matchDetails);

  } catch (error) {
    console.error('❌ Error in getJobMatch:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get job match details',
      error: error.message
    });
  }
};

// Get skill gap analysis for a specific job
export const getSkillGapAnalysis = async (req, res) => {
  try {
    const userId = req.user.id;
    const jobId = req.params.jobId;

    console.log('🔍 Getting skill gap analysis for job:', jobId, 'user:', userId);

    // Check cache first
    const cachedSkillGap = recommendationCache.getSkillGap(userId, jobId);
    if (cachedSkillGap) {
      return res.json(cachedSkillGap);
    }

    // Get user data
    const users = UserDB.getAll();
    const user = users.find(u => u.id === userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get job data
    const allJobs = JobDB.findAll();
    const job = allJobs.find(j => j.id === jobId);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Get user profile data (check cache first)
    let userProfile = recommendationCache.getUserProfile(userId);
    if (!userProfile) {
      userProfile = {
        id: user.id,
        skills: user.skills || user.profile?.skills || [],
        experience: user.jobExperience || user.experience || [],
        education: user.education || [],
        location: user.location || user.profile?.location || '',
        preferredSalary: user.preferredSalary || user.profile?.preferredSalary || '',
        seniorityLevel: user.seniorityLevel || user.profile?.seniorityLevel || 'entry',
        preferences: user.preferences || {}
      };
      recommendationCache.setUserProfile(userId, userProfile);
    }

    // Get skill gap analysis
    const skillGapAnalysis = getSkillGapAnalysis(userProfile, job);

    if (!skillGapAnalysis.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to analyze skill gaps'
      });
    }

    // Cache the result
    recommendationCache.setSkillGap(userId, jobId, skillGapAnalysis);

    console.log('✅ Skill gap analysis completed');
    console.log('   Current skills:', skillGapAnalysis.data.currentSkills.length);
    console.log('   Missing skills:', skillGapAnalysis.data.missingSkills.length);
    console.log('   Skill match percentage:', skillGapAnalysis.data.skillMatchPercentage);

    res.json(skillGapAnalysis);

  } catch (error) {
    console.error('❌ Error in getSkillGapAnalysis:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get skill gap analysis',
      error: error.message
    });
  }
};

// Get cache statistics
export const getCacheStats = async (req, res) => {
  try {
    const stats = recommendationCache.getCacheStats();
    
    res.json({
      success: true,
      data: stats,
      message: 'Cache statistics retrieved successfully'
    });
  } catch (error) {
    console.error('❌ Error getting cache stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get cache statistics',
      error: error.message
    });
  }
};

// Clear cache (admin only)
export const clearCache = async (req, res) => {
  try {
    recommendationCache.clearAllCaches();
    
    res.json({
      success: true,
      message: 'All recommendation caches cleared successfully'
    });
  } catch (error) {
    console.error('❌ Error clearing cache:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear cache',
      error: error.message
    });
  }
}; 