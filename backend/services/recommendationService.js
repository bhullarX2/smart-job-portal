// Recommendation service for job matching

// Enhanced skill matching function
const calculateSkillMatch = (userSkills, jobRequirements) => {
  if (!userSkills || userSkills.length === 0 || !jobRequirements || jobRequirements.length === 0) {
    return 0;
  }

  // Convert user skills to lowercase for comparison
  const userSkillNames = userSkills.map(skill => 
    typeof skill === 'string' ? skill.toLowerCase() : skill.name?.toLowerCase() || ''
  ).filter(skill => skill.length > 0);

  // Convert job requirements to lowercase for comparison
  const jobReqNames = jobRequirements.map(req => req.toLowerCase()).filter(req => req.length > 0);

  if (userSkillNames.length === 0 || jobReqNames.length === 0) {
    return 0;
  }

  // Count matches
  let matches = 0;
  const matchedSkills = [];

  jobReqNames.forEach(jobReq => {
    userSkillNames.forEach(userSkill => {
      if (userSkill.includes(jobReq) || jobReq.includes(userSkill)) {
        matches++;
        matchedSkills.push(jobReq);
      }
    });
  });

  // Calculate match percentage
  const matchPercentage = (matches / jobReqNames.length) * 100;
  
  return {
    percentage: Math.round(matchPercentage),
    matches: matchedSkills,
    totalRequired: jobReqNames.length
  };
};

// Enhanced education matching function
const calculateEducationMatch = (userEducation, jobRequirements) => {
  if (!userEducation || userEducation.length === 0 || !jobRequirements) {
    return { percentage: 0, matches: [], totalRequired: 0 };
  }

  // Extract education degrees and fields
  const userEducationFields = userEducation.map(edu => 
    (edu.degree || edu).toLowerCase()
  );

  // Convert job requirements to lowercase
  const jobReqLower = jobRequirements.toLowerCase();
  
  let matches = 0;
  const matchedEducation = [];

  userEducationFields.forEach(eduField => {
    if (jobReqLower.includes(eduField) || eduField.includes(jobReqLower)) {
      matches++;
      matchedEducation.push(eduField);
    }
  });

  // Calculate match percentage (considering education as one requirement)
  const matchPercentage = matches > 0 ? 100 : 0;
  
  return {
    percentage: matchPercentage,
    matches: matchedEducation,
    totalRequired: 1
  };
};

// Enhanced experience matching function
const calculateExperienceMatch = (userExperience, jobRequirements) => {
  if (!userExperience || userExperience.length === 0 || !jobRequirements) {
    return { percentage: 0, matches: [], totalRequired: 0 };
  }

  // Extract job titles and descriptions from user experience
  const userExpText = userExperience.map(exp => 
    `${exp.jobTitle || exp.title || ''} ${exp.description || ''} ${exp.company || ''}`
  ).join(' ').toLowerCase();

  // Convert job requirements to lowercase
  const jobReqLower = jobRequirements.toLowerCase();
  
  // Check if any experience keywords match job requirements
  const experienceKeywords = userExpText.split(' ');
  let matches = 0;
  const matchedExperience = [];

  experienceKeywords.forEach(keyword => {
    if (keyword.length > 3 && jobReqLower.includes(keyword)) {
      matches++;
      matchedExperience.push(keyword);
    }
  });

  // Calculate match percentage based on keyword matches
  const matchPercentage = Math.min((matches / Math.max(experienceKeywords.length, 1)) * 100, 100);
  
  return {
    percentage: Math.round(matchPercentage),
    matches: matchedExperience,
    totalRequired: experienceKeywords.length
  };
};

// Enhanced job matching function
const calculateJobMatch = (userProfile, job) => {
  // Parse job requirements (comma-separated string)
  const jobRequirements = job.requirements ? 
    job.requirements.split(',').map(req => req.trim()).filter(req => req.length > 0) : 
    [];

  // Calculate match scores for each section
  const skillMatch = calculateSkillMatch(userProfile.skills, jobRequirements);
  const educationMatch = calculateEducationMatch(userProfile.education, job.requirements || '');
  const experienceMatch = calculateExperienceMatch(userProfile.experience, job.requirements || '');

  // Count how many sections have matches
  const sectionsWithMatches = [
    skillMatch.percentage > 0,
    educationMatch.percentage > 0,
    experienceMatch.percentage > 0
  ].filter(Boolean).length;

  // Calculate overall match score with more flexible weighting
  const overallScore = Math.round(
    (skillMatch.percentage * 0.4) + 
    (educationMatch.percentage * 0.3) + 
    (experienceMatch.percentage * 0.3)
  );

  return {
    skillMatch,
    educationMatch,
    experienceMatch,
    sectionsWithMatches,
    overallScore
  };
};

export const getRecommendedJobs = (userProfile, allJobs, limit = 10) => {
  try {
    console.log('🔍 Starting recommendation calculation...');
    console.log('User Profile:', {
      skillsCount: userProfile.skills?.length || 0,
      educationCount: userProfile.education?.length || 0,
      experienceCount: userProfile.experience?.length || 0
    });
    console.log('Total Jobs:', allJobs.length);

    const recommendations = allJobs.map(job => {
      const matchResult = calculateJobMatch(userProfile, job);
      
      // More flexible recommendation criteria
      const shouldRecommend = (
        // Option 1: At least 1 section matches with decent score
        (matchResult.sectionsWithMatches >= 1 && matchResult.overallScore >= 15) ||
        // Option 2: High skill match (most important)
        (matchResult.skillMatch.percentage >= 30) ||
        // Option 3: Good overall score
        (matchResult.overallScore >= 25)
      );

      const result = {
        ...job,
        matchScore: matchResult.overallScore,
        shouldRecommend,
        sectionsWithMatches: matchResult.sectionsWithMatches,
        matchBreakdown: {
          skills: matchResult.skillMatch,
          education: matchResult.educationMatch,
          experience: matchResult.experienceMatch
        },
        matchDetails: {
          skillMatch: matchResult.skillMatch.percentage,
          educationMatch: matchResult.educationMatch.percentage,
          experienceMatch: matchResult.experienceMatch.percentage
        }
      };

      // Debug logging for jobs with matches
      if (matchResult.sectionsWithMatches > 0 || matchResult.overallScore > 10) {
        console.log(`📋 Job: ${job.title} - Score: ${matchResult.overallScore}% - Sections: ${matchResult.sectionsWithMatches}`);
        console.log(`   Skills: ${matchResult.skillMatch.percentage}%, Education: ${matchResult.educationMatch.percentage}%, Experience: ${matchResult.experienceMatch.percentage}%`);
        console.log(`   Should Recommend: ${shouldRecommend}`);
      }

      return result;
    });
    
    // Filter and sort recommendations
    const filteredRecommendations = recommendations
      .filter(job => job.shouldRecommend)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);

    console.log(`✅ Found ${filteredRecommendations.length} recommendations out of ${allJobs.length} jobs`);
    
    return filteredRecommendations;
      
  } catch (error) {
    console.error('Error calculating job recommendations:', error);
    return [];
  }
};

// Get detailed match analysis for a specific job
export const getJobMatchDetails = (userProfile, job) => {
  try {
    const matchResult = calculateJobMatch(userProfile, job);

    // Generate recommendations
    const recommendations = [];
    
    if (matchResult.skillMatch.percentage < 50) {
      const jobRequirements = job.requirements ? 
        job.requirements.split(',').map(req => req.trim()).filter(req => req.length > 0) : 
        [];
      
      const missingSkills = jobRequirements.filter(req => 
        !matchResult.skillMatch.matches.includes(req)
      ).slice(0, 3);
      
      if (missingSkills.length > 0) {
        recommendations.push({
          type: 'skill',
          message: `Consider learning: ${missingSkills.join(', ')}`
        });
      }
    }

    if (matchResult.educationMatch.percentage === 0) {
      recommendations.push({
        type: 'education',
        message: 'Consider relevant education or certifications for this role'
      });
    }

    if (matchResult.experienceMatch.percentage < 30) {
      recommendations.push({
        type: 'experience',
        message: 'Consider gaining relevant work experience for this position'
      });
    }

    return {
      success: true,
      data: {
        overallScore: matchResult.overallScore,
        sectionsWithMatches: matchResult.sectionsWithMatches,
        skillsMatch: matchResult.skillMatch.percentage,
        educationMatch: matchResult.educationMatch.percentage,
        experienceMatch: matchResult.experienceMatch.percentage,
        matchBreakdown: {
          skills: matchResult.skillMatch,
          education: matchResult.educationMatch,
          experience: matchResult.experienceMatch
        },
        recommendations
      }
    };
  } catch (error) {
    console.error('Error getting job match details:', error);
    return {
      success: false,
      message: 'Error calculating match details'
    };
  }
};

// Get skill gap analysis for a specific job
export const getSkillGapAnalysis = (userProfile, job) => {
  try {
    const matchResult = calculateJobMatch(userProfile, job);
    
    // Parse job requirements
    const jobRequirements = job.requirements ? 
      job.requirements.split(',').map(req => req.trim()).filter(req => req.length > 0) : 
      [];

    // Find missing skills
    const userSkillNames = (userProfile.skills || []).map(skill => 
      typeof skill === 'string' ? skill.toLowerCase() : skill.name?.toLowerCase() || ''
    );
    
    const missingSkills = jobRequirements.filter(req => 
      !userSkillNames.some(skill => skill.includes(req.toLowerCase()) || req.toLowerCase().includes(skill))
    );

    return {
      success: true,
      data: {
        currentSkills: userProfile.skills || [],
        requiredSkills: jobRequirements,
        missingSkills,
        skillMatchPercentage: matchResult.skillMatch.percentage,
        recommendations: missingSkills.slice(0, 5).map(skill => ({
          skill,
          priority: 'high',
          suggestion: `Learn ${skill} to improve your match for this position`
        }))
      }
    };
  } catch (error) {
    console.error('Error getting skill gap analysis:', error);
    return {
      success: false,
      message: 'Error analyzing skill gaps'
    };
  }
}; 