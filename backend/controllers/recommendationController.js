import { getRecommendedJobs, getJobMatchDetails, getSkillGapAnalysis } from '../services/recommendationService.js';
import { UserDB, JobDB } from '../database.js';

// Get recommended jobs for the authenticated user
export const getUserRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 10;
    const minMatch = parseInt(req.query.minMatch) || 0;

    console.log('🔍 Getting recommendations for user:', userId);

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

    console.log('📊 User Profile Data:');
    console.log('  - Skills:', user.skills || user.profile?.skills || []);
    console.log('  - Education:', user.education || []);
    console.log('  - Experience:', user.jobExperience || user.experience || []);
    console.log('  - Total Active Jobs:', activeJobs.length);

    // Get user profile data for recommendations
    const userProfile = {
      skills: user.skills || user.profile?.skills || [],
      experience: user.jobExperience || user.experience || [],
      education: user.education || []
    };

    // Get recommendations using enhanced algorithm
    const recommendations = getRecommendedJobs(userProfile, activeJobs, limit);

    console.log('📋 Raw Recommendations:', recommendations.length);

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
      totalSections: 3,
      completedSections: [
        userProfile.skills.length > 0,
        userProfile.experience.length > 0,
        userProfile.education.length > 0
      ].filter(Boolean).length
    };

    // Log recommendation details for debugging
    if (filteredRecommendations.length > 0) {
      console.log('🎯 Top Recommendations:');
      filteredRecommendations.slice(0, 3).forEach((job, index) => {
        console.log(`  ${index + 1}. ${job.title} at ${job.company} - Score: ${job.matchScore}%`);
        console.log(`     Skills: ${job.matchDetails.skillMatch}%, Education: ${job.matchDetails.educationMatch}%, Experience: ${job.matchDetails.experienceMatch}%`);
      });
    } else {
      console.log('⚠️ No recommendations found. Possible reasons:');
      console.log('  - User profile is incomplete');
      console.log('  - No active jobs available');
      console.log('  - Job requirements don\'t match user profile');
      console.log('  - Matching criteria too strict');
    }

    res.json({
      success: true,
      data: filteredRecommendations,
      total: filteredRecommendations.length,
      userProfile: profileStats,
      recommendationCriteria: {
        description: "Jobs are recommended when skills, education, or experience match job requirements",
        criteria: [
          "At least 1 section matches with score >= 15%",
          "High skill match (>= 30%)",
          "Good overall score (>= 25%)"
        ],
        minMatchScore: 15,
        debugInfo: {
          totalJobs: activeJobs.length,
          userSkillsCount: userProfile.skills.length,
          userEducationCount: userProfile.education.length,
          userExperienceCount: userProfile.experience.length
        }
      }
    });

  } catch (error) {
    console.error('❌ Error getting user recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting job recommendations',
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

    // Read user and job data
    const users = UserDB.getAll();
    const jobs = JobDB.findAll();

    const user = users.find(u => u.id === userId);
    const job = jobs.find(j => j.id === jobId);
    
    if (!user || !job) {
      console.log('❌ User or job not found');
      return res.status(404).json({
        success: false,
        message: 'User or job not found'
      });
    }

    // Get user profile data
    const userProfile = {
      skills: user.skills || user.profile?.skills || [],
      experience: user.jobExperience || user.experience || [],
      education: user.education || []
    };

    // Get match details
    const matchDetails = getJobMatchDetails(userProfile, job);

    if (!matchDetails.success) {
      return res.status(500).json(matchDetails);
    }

    console.log('✅ Match details calculated successfully');

    res.json(matchDetails);

  } catch (error) {
    console.error('❌ Error getting job match details:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting job match details',
      error: error.message
    });
  }
};

// Get skill gap analysis for a specific job
export const getSkillGap = async (req, res) => {
  try {
    const userId = req.user.id;
    const jobId = req.params.jobId;

    console.log('🔍 Getting skill gap analysis for job:', jobId, 'user:', userId);

    // Read user and job data
    const users = UserDB.getAll();
    const jobs = JobDB.findAll();

    const user = users.find(u => u.id === userId);
    const job = jobs.find(j => j.id === jobId);
    
    if (!user || !job) {
      console.log('❌ User or job not found');
      return res.status(404).json({
        success: false,
        message: 'User or job not found'
      });
    }

    // Get user profile data
    const userProfile = {
      skills: user.skills || user.profile?.skills || [],
      experience: user.jobExperience || user.experience || [],
      education: user.education || []
    };

    // Get skill gap analysis
    const skillGap = getSkillGapAnalysis(userProfile, job);

    if (!skillGap.success) {
      return res.status(500).json(skillGap);
    }

    console.log('✅ Skill gap analysis completed');

    res.json(skillGap);

  } catch (error) {
    console.error('❌ Error getting skill gap analysis:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting skill gap analysis',
      error: error.message
    });
  }
}; 