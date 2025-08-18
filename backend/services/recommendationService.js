// Enhanced Recommendation Service for Smart Job Portal
import { UserDB, JobDB } from '../database.js';

// Skill synonyms for better matching
const SKILL_SYNONYMS = {
  'javascript': ['js', 'ecmascript', 'javascript es6', 'javascript es2015'],
  'react': ['react.js', 'reactjs', 'react-js', 'reactjs', 'react native'],
  'node.js': ['nodejs', 'node', 'nodejs', 'express'],
  'python': ['py', 'python3', 'python 3'],
  'machine learning': ['ml', 'ai', 'artificial intelligence', 'deep learning'],
  'data science': ['data analytics', 'data analysis', 'statistics'],
  'aws': ['amazon web services', 'cloud computing'],
  'docker': ['containerization', 'kubernetes'],
  'sql': ['mysql', 'postgresql', 'database', 'oracle'],
  'mongodb': ['nosql', 'document database'],
  'git': ['version control', 'github', 'gitlab'],
  'html': ['html5', 'markup'],
  'css': ['css3', 'styling', 'sass', 'scss'],
  'typescript': ['ts', 'typed javascript'],
  'vue.js': ['vue', 'vuejs'],
  'angular': ['angularjs', 'angular 2+'],
  'php': ['php7', 'php8', 'wordpress'],
  'java': ['java 8', 'java 11', 'spring'],
  'c++': ['cpp', 'c plus plus'],
  'c#': ['csharp', '.net', 'dotnet']
};

// Seniority level mapping
const SENIORITY_LEVELS = {
  'entry': 1,
  'junior': 2,
  'mid': 3,
  'senior': 4,
  'lead': 5,
  'principal': 6,
  'architect': 7
};

// Normalize skill names for consistent matching
const normalizeSkill = (skill) => {
  if (!skill) return '';
  
  const normalized = skill.toLowerCase().trim();
  
  // Check synonyms first
  for (const [main, synonyms] of Object.entries(SKILL_SYNONYMS)) {
    if (synonyms.includes(normalized) || normalized.includes(main)) {
      return main;
    }
  }
  
  return normalized;
};

// Calculate Levenshtein distance for fuzzy matching
const levenshteinDistance = (str1, str2) => {
  const matrix = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
};

// Calculate similarity between two strings
const calculateSimilarity = (str1, str2) => {
  if (!str1 || !str2) return 0;
  
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 1.0;
  
  const distance = levenshteinDistance(longer, shorter);
  return (longer.length - distance) / longer.length;
};

// Enhanced skill matching with semantic understanding
const calculateSkillMatch = (userSkills, jobRequirements) => {
  if (!userSkills || userSkills.length === 0 || !jobRequirements || jobRequirements.length === 0) {
    return { percentage: 0, matches: [], totalRequired: 0, details: [] };
  }

  // Normalize user skills
  const normalizedUserSkills = userSkills.map(skill => ({
    original: skill,
    normalized: normalizeSkill(typeof skill === 'string' ? skill : skill.name || skill),
    level: skill.level || 'intermediate',
    yearsOfExperience: skill.yearsOfExperience || 0
  })).filter(skill => skill.normalized.length > 0);

  // Normalize job requirements
  const normalizedJobReqs = jobRequirements.map(req => ({
    original: req,
    normalized: normalizeSkill(req)
  })).filter(req => req.normalized.length > 0);

  if (normalizedUserSkills.length === 0 || normalizedJobReqs.length === 0) {
    return { percentage: 0, matches: [], totalRequired: normalizedJobReqs.length, details: [] };
  }

  let matches = 0;
  const matchedSkills = [];
  const matchDetails = [];

  normalizedJobReqs.forEach(jobReq => {
    let bestMatch = null;
    let bestSimilarity = 0;

    normalizedUserSkills.forEach(userSkill => {
      // Exact match
      if (userSkill.normalized === jobReq.normalized) {
        bestMatch = userSkill;
        bestSimilarity = 1.0;
        return;
      }

      // Fuzzy match
      const similarity = calculateSimilarity(userSkill.normalized, jobReq.normalized);
      if (similarity > bestSimilarity && similarity > 0.8) { // 80% similarity threshold
        bestSimilarity = similarity;
        bestMatch = userSkill;
      }
    });

    if (bestMatch && bestSimilarity > 0.8) {
      matches++;
      matchedSkills.push(jobReq.original);
      matchDetails.push({
        jobRequirement: jobReq.original,
        userSkill: bestMatch.original,
        similarity: bestSimilarity,
        level: bestMatch.level,
        yearsOfExperience: bestMatch.yearsOfExperience
      });
    }
  });

  const matchPercentage = (matches / normalizedJobReqs.length) * 100;

  return {
    percentage: Math.round(matchPercentage),
    matches: matchedSkills,
    totalRequired: normalizedJobReqs.length,
    details: matchDetails
  };
};

// Enhanced education matching
const calculateEducationMatch = (userEducation, jobRequirements) => {
  if (!userEducation || userEducation.length === 0 || !jobRequirements) {
    return { percentage: 0, matches: [], totalRequired: 0 };
  }

  const educationKeywords = [
    'bachelor', 'master', 'phd', 'doctorate', 'degree', 'diploma', 'certification',
    'computer science', 'engineering', 'information technology', 'software engineering',
    'data science', 'mathematics', 'statistics', 'business', 'management'
  ];

  const userEducationText = userEducation.map(edu => 
    `${edu.degree || edu} ${edu.field || ''} ${edu.institution || ''}`
  ).join(' ').toLowerCase();

  const jobReqLower = jobRequirements.toLowerCase();
  
  let matches = 0;
  const matchedEducation = [];

  educationKeywords.forEach(keyword => {
    if (userEducationText.includes(keyword) && jobReqLower.includes(keyword)) {
      matches++;
      matchedEducation.push(keyword);
    }
  });

  // Calculate match percentage based on keyword matches
  const matchPercentage = Math.min((matches / Math.max(educationKeywords.length, 1)) * 100, 100);

  return {
    percentage: Math.round(matchPercentage),
    matches: matchedEducation,
    totalRequired: educationKeywords.length
  };
};

// Enhanced experience matching
const calculateExperienceMatch = (userExperience, jobRequirements) => {
  if (!userExperience || userExperience.length === 0 || !jobRequirements) {
    return { percentage: 0, matches: [], totalRequired: 0 };
  }

  // Extract relevant information from user experience
  const userExpText = userExperience.map(exp => 
    `${exp.jobTitle || exp.title || ''} ${exp.description || ''} ${exp.company || ''} ${exp.skills || []}`
  ).join(' ').toLowerCase();

  const jobReqLower = jobRequirements.toLowerCase();
  
  // Extract keywords from job requirements
  const jobKeywords = jobReqLower.split(/\s+/).filter(word => word.length > 3);
  
  let matches = 0;
  const matchedExperience = [];

  jobKeywords.forEach(keyword => {
    if (userExpText.includes(keyword)) {
      matches++;
      matchedExperience.push(keyword);
    }
  });

  // Calculate match percentage
  const matchPercentage = Math.min((matches / Math.max(jobKeywords.length, 1)) * 100, 100);

  return {
    percentage: Math.round(matchPercentage),
    matches: matchedExperience,
    totalRequired: jobKeywords.length
  };
};

// Location matching
const calculateLocationMatch = (userLocation, jobLocation) => {
  if (!userLocation || !jobLocation) {
    return { percentage: 0, matches: [], totalRequired: 0 };
  }

  const userLocLower = userLocation.toLowerCase();
  const jobLocLower = jobLocation.toLowerCase();

  // Exact match
  if (userLocLower === jobLocLower) {
    return { percentage: 100, matches: [jobLocation], totalRequired: 1 };
  }

  // Partial match (same city or country)
  const userParts = userLocLower.split(',').map(part => part.trim());
  const jobParts = jobLocLower.split(',').map(part => part.trim());

  let matches = 0;
  const matchedLocations = [];

  userParts.forEach(userPart => {
    jobParts.forEach(jobPart => {
      if (userPart === jobPart && userPart.length > 0) {
        matches++;
        matchedLocations.push(jobPart);
      }
    });
  });

  const matchPercentage = matches > 0 ? 50 : 0; // Partial match gets 50%

  return {
    percentage: matchPercentage,
    matches: matchedLocations,
    totalRequired: 1
  };
};

// Salary matching
const calculateSalaryMatch = (userPreferredSalary, jobSalary) => {
  if (!userPreferredSalary || !jobSalary) {
    return { percentage: 50, matches: [], totalRequired: 1 }; // Neutral score
  }

  // Extract salary ranges
  const userSalary = extractSalaryRange(userPreferredSalary);
  const jobSalaryRange = extractSalaryRange(jobSalary);

  if (!userSalary || !jobSalaryRange) {
    return { percentage: 50, matches: [], totalRequired: 1 };
  }

  // Check if salary ranges overlap
  const overlap = Math.min(userSalary.max, jobSalaryRange.max) - Math.max(userSalary.min, jobSalaryRange.min);
  
  if (overlap > 0) {
    const overlapPercentage = (overlap / Math.max(userSalary.max - userSalary.min, 1)) * 100;
    return { percentage: Math.round(overlapPercentage), matches: ['Salary range matches'], totalRequired: 1 };
  }

  // No overlap - calculate how far apart they are
  const gap = Math.max(userSalary.min - jobSalaryRange.max, jobSalaryRange.min - userSalary.max);
  const gapPercentage = Math.max(0, 100 - (gap / 10000) * 10); // Reduce score based on gap

  return { percentage: Math.round(gapPercentage), matches: [], totalRequired: 1 };
};

// Extract salary range from string
const extractSalaryRange = (salaryString) => {
  const numbers = salaryString.match(/\d+/g);
  if (!numbers || numbers.length < 2) return null;

  const min = Math.min(...numbers.map(n => parseInt(n)));
  const max = Math.max(...numbers.map(n => parseInt(n)));

  return { min, max };
};

// Seniority level matching
const calculateSeniorityMatch = (userSeniority, jobLevel) => {
  if (!userSeniority || !jobLevel) {
    return { percentage: 50, matches: [], totalRequired: 1 }; // Neutral score
  }

  const userLevel = SENIORITY_LEVELS[userSeniority.toLowerCase()] || 1;
  const jobSeniority = SENIORITY_LEVELS[jobLevel.toLowerCase()] || 1;

  // Calculate how close the levels are
  const levelDifference = Math.abs(userLevel - jobSeniority);
  const maxDifference = Math.max(...Object.values(SENIORITY_LEVELS)) - Math.min(...Object.values(SENIORITY_LEVELS));
  
  const matchPercentage = Math.max(0, 100 - (levelDifference / maxDifference) * 100);

  return {
    percentage: Math.round(matchPercentage),
    matches: [`User: ${userSeniority}, Job: ${jobLevel}`],
    totalRequired: 1
  };
};

// Standardized user profile class
class UserProfile {
  constructor(userData) {
    this.id = userData.id;
    this.skills = this.normalizeSkills(userData.skills || userData.profile?.skills || []);
    this.experience = this.normalizeExperience(userData.experience || userData.jobExperience || []);
    this.education = this.normalizeEducation(userData.education || []);
    this.location = userData.location || userData.profile?.location || '';
    this.preferredSalary = userData.preferredSalary || userData.profile?.preferredSalary || '';
    this.seniorityLevel = userData.seniorityLevel || userData.profile?.seniorityLevel || 'entry';
    this.preferences = userData.preferences || {};
  }

  normalizeSkills(skills) {
    return skills.map(skill => ({
      name: typeof skill === 'string' ? skill : skill.name || skill,
      level: skill.level || 'intermediate',
      yearsOfExperience: skill.yearsOfExperience || 0
    }));
  }

  normalizeExperience(experience) {
    return experience.map(exp => ({
      title: exp.jobTitle || exp.title || '',
      company: exp.company || '',
      duration: exp.duration || '',
      description: exp.description || '',
      skills: exp.skills || []
    }));
  }

  normalizeEducation(education) {
    return education.map(edu => ({
      degree: edu.degree || edu,
      field: edu.field || '',
      institution: edu.institution || '',
      year: edu.year || ''
    }));
  }
}

// Enhanced job matching function
const calculateJobMatch = (userProfile, job) => {
  // Parse job requirements
  const jobRequirements = job.requirements ? 
    job.requirements.split(',').map(req => req.trim()).filter(req => req.length > 0) : 
    [];

  // Calculate match scores for each section
  const skillMatch = calculateSkillMatch(userProfile.skills, jobRequirements);
  const educationMatch = calculateEducationMatch(userProfile.education, job.requirements || '');
  const experienceMatch = calculateExperienceMatch(userProfile.experience, job.requirements || '');
  const locationMatch = calculateLocationMatch(userProfile.location, job.location || '');
  const salaryMatch = calculateSalaryMatch(userProfile.preferredSalary, job.salary || '');
  const seniorityMatch = calculateSeniorityMatch(userProfile.seniorityLevel, job.level || 'entry');

  // Dynamic weighting based on job type and user preferences
  const weights = getWeightsForJobType(job.category || 'general');
  
  // Calculate overall match score
  const overallScore = Math.round(
    (skillMatch.percentage * weights.skills) +
    (educationMatch.percentage * weights.education) +
    (experienceMatch.percentage * weights.experience) +
    (locationMatch.percentage * weights.location) +
    (salaryMatch.percentage * weights.salary) +
    (seniorityMatch.percentage * weights.seniority)
  );

  // Count sections with matches
  const sectionsWithMatches = [
    skillMatch.percentage > 0,
    educationMatch.percentage > 0,
    experienceMatch.percentage > 0,
    locationMatch.percentage > 0,
    salaryMatch.percentage > 0,
    seniorityMatch.percentage > 0
  ].filter(Boolean).length;

  return {
    skillMatch,
    educationMatch,
    experienceMatch,
    locationMatch,
    salaryMatch,
    seniorityMatch,
    sectionsWithMatches,
    overallScore,
    weights
  };
};

// Get weights based on job category
const getWeightsForJobType = (category) => {
  const weightConfigs = {
    'software-development': {
      skills: 0.4,
      education: 0.2,
      experience: 0.25,
      location: 0.05,
      salary: 0.05,
      seniority: 0.05
    },
    'data-science': {
      skills: 0.35,
      education: 0.3,
      experience: 0.25,
      location: 0.05,
      salary: 0.03,
      seniority: 0.02
    },
    'design': {
      skills: 0.3,
      education: 0.2,
      experience: 0.3,
      location: 0.1,
      salary: 0.05,
      seniority: 0.05
    },
    'marketing': {
      skills: 0.25,
      education: 0.25,
      experience: 0.3,
      location: 0.1,
      salary: 0.05,
      seniority: 0.05
    },
    'general': {
      skills: 0.3,
      education: 0.25,
      experience: 0.25,
      location: 0.1,
      salary: 0.05,
      seniority: 0.05
    }
  };

  return weightConfigs[category] || weightConfigs.general;
};

// Main recommendation function
export const getRecommendedJobs = (userProfile, allJobs, limit = 10) => {
  try {
    console.log('🔍 Starting enhanced recommendation calculation...');
    
    // Convert user data to standardized profile
    const profile = new UserProfile(userProfile);
    
    console.log('User Profile:', {
      skillsCount: profile.skills.length,
      educationCount: profile.education.length,
      experienceCount: profile.experience.length,
      location: profile.location,
      seniorityLevel: profile.seniorityLevel
    });
    console.log('Total Jobs:', allJobs.length);

    const recommendations = allJobs.map(job => {
      const matchResult = calculateJobMatch(profile, job);
      
      // Enhanced recommendation criteria
      const shouldRecommend = (
        // High overall score
        matchResult.overallScore >= 25 ||
        // Good skill match with decent overall score
        (matchResult.skillMatch.percentage >= 30 && matchResult.overallScore >= 15) ||
        // Multiple sections match
        (matchResult.sectionsWithMatches >= 3 && matchResult.overallScore >= 20) ||
        // Location match with decent skills
        (matchResult.locationMatch.percentage >= 50 && matchResult.skillMatch.percentage >= 20)
      );

      const result = {
        ...job,
        matchScore: matchResult.overallScore,
        shouldRecommend,
        sectionsWithMatches: matchResult.sectionsWithMatches,
        matchBreakdown: {
          skills: matchResult.skillMatch,
          education: matchResult.educationMatch,
          experience: matchResult.experienceMatch,
          location: matchResult.locationMatch,
          salary: matchResult.salaryMatch,
          seniority: matchResult.seniorityMatch
        },
        matchDetails: {
          skillMatch: matchResult.skillMatch.percentage,
          educationMatch: matchResult.educationMatch.percentage,
          experienceMatch: matchResult.experienceMatch.percentage,
          locationMatch: matchResult.locationMatch.percentage,
          salaryMatch: matchResult.salaryMatch.percentage,
          seniorityMatch: matchResult.seniorityMatch.percentage
        },
        weights: matchResult.weights
      };

      // Debug logging for jobs with good matches
      if (matchResult.overallScore > 20 || matchResult.sectionsWithMatches >= 2) {
        console.log(`📋 Job: ${job.title} - Score: ${matchResult.overallScore}% - Sections: ${matchResult.sectionsWithMatches}`);
        console.log(`   Skills: ${matchResult.skillMatch.percentage}%, Education: ${matchResult.educationMatch.percentage}%, Experience: ${matchResult.experienceMatch.percentage}%`);
        console.log(`   Location: ${matchResult.locationMatch.percentage}%, Salary: ${matchResult.salaryMatch.percentage}%, Seniority: ${matchResult.seniorityMatch.percentage}%`);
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
    const profile = new UserProfile(userProfile);
    const matchResult = calculateJobMatch(profile, job);

    // Generate improvement recommendations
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
          priority: 'high',
          message: `Consider learning: ${missingSkills.join(', ')}`,
          impact: 'High impact on match score'
        });
      }
    }

    if (matchResult.educationMatch.percentage === 0) {
      recommendations.push({
        type: 'education',
        priority: 'medium',
        message: 'Consider relevant education or certifications for this role',
        impact: 'Medium impact on match score'
      });
    }

    if (matchResult.experienceMatch.percentage < 30) {
      recommendations.push({
        type: 'experience',
        priority: 'medium',
        message: 'Consider gaining relevant work experience for this position',
        impact: 'Medium impact on match score'
      });
    }

    if (matchResult.locationMatch.percentage === 0) {
      recommendations.push({
        type: 'location',
        priority: 'low',
        message: 'Consider remote work or relocation for this position',
        impact: 'Low impact on match score'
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
        locationMatch: matchResult.locationMatch.percentage,
        salaryMatch: matchResult.salaryMatch.percentage,
        seniorityMatch: matchResult.seniorityMatch.percentage,
        matchBreakdown: {
          skills: matchResult.skillMatch,
          education: matchResult.educationMatch,
          experience: matchResult.experienceMatch,
          location: matchResult.locationMatch,
          salary: matchResult.salaryMatch,
          seniority: matchResult.seniorityMatch
        },
        recommendations,
        weights: matchResult.weights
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
    const profile = new UserProfile(userProfile);
    const matchResult = calculateJobMatch(profile, job);
    
    // Parse job requirements
    const jobRequirements = job.requirements ? 
      job.requirements.split(',').map(req => req.trim()).filter(req => req.length > 0) : 
      [];

    // Find missing skills
    const userSkillNames = profile.skills.map(skill => skill.name.toLowerCase());
    
    const missingSkills = jobRequirements.filter(req => 
      !userSkillNames.some(skill => skill.includes(req.toLowerCase()) || req.toLowerCase().includes(skill))
    );

    // Categorize skills by priority
    const skillCategories = {
      essential: missingSkills.slice(0, 3),
      important: missingSkills.slice(3, 6),
      niceToHave: missingSkills.slice(6, 10)
    };

    return {
      success: true,
      data: {
        currentSkills: profile.skills.map(s => s.name),
        requiredSkills: jobRequirements,
        missingSkills,
        skillCategories,
        skillMatchPercentage: matchResult.skillMatch.percentage,
        recommendations: [
          ...skillCategories.essential.map(skill => ({
            skill,
            priority: 'essential',
            suggestion: `Learn ${skill} - this is essential for this position`,
            estimatedTime: '2-4 weeks'
          })),
          ...skillCategories.important.map(skill => ({
            skill,
            priority: 'important',
            suggestion: `Consider learning ${skill} to improve your match`,
            estimatedTime: '1-2 weeks'
          })),
          ...skillCategories.niceToHave.map(skill => ({
            skill,
            priority: 'nice-to-have',
            suggestion: `${skill} would be beneficial but not required`,
            estimatedTime: '1 week'
          }))
        ]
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