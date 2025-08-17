import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class JobRecommendationService {
  constructor() {
    // Use main jobs.json instead of technology_jobs.json to avoid demo jobs
    this.jobsDataPath = path.join(__dirname, '../data/jobs.json');
    this.usersDataPath = path.join(__dirname, '../data/users.json');
  }

  // Load jobs from JSON file
  async loadJobs() {
    try {
      const data = await fs.readFile(this.jobsDataPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error loading jobs data:', error);
      return [];
    }
  }

  // Load users from JSON file
  async loadUsers() {
    try {
      const data = await fs.readFile(this.usersDataPath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error loading users data:', error);
      return [];
    }
  }

  // Calculate skill match score between user skills and job requirements
  calculateSkillMatch(userSkills, jobSkills) {
    if (!userSkills || userSkills.length === 0 || !jobSkills || jobSkills.length === 0) {
      return 0;
    }

    const userSkillsLower = userSkills.map(skill => skill.toLowerCase());
    const jobSkillsLower = jobSkills.map(skill => skill.toLowerCase());
    
    const matchingSkills = jobSkillsLower.filter(skill => 
      userSkillsLower.some(userSkill => 
        userSkill.includes(skill) || skill.includes(userSkill)
      )
    );

    return (matchingSkills.length / jobSkillsLower.length) * 100;
  }

  // Calculate experience level match
  calculateExperienceMatch(userExperience, jobExperienceLevel) {
    const experienceMap = {
      'Entry/Beginner': 1,
      'Junior': 1,
      'Medium': 2,
      'Mid': 2,
      'Professional': 3,
      'Senior': 3,
      'Expert': 4,
      'Lead': 4
    };

    const userLevel = experienceMap[userExperience] || 1;
    const jobLevel = experienceMap[jobExperienceLevel] || 1;

    // Perfect match gets 100%, within 1 level gets 80%, within 2 levels gets 60%
    const levelDiff = Math.abs(userLevel - jobLevel);
    if (levelDiff === 0) return 100;
    if (levelDiff === 1) return 80;
    if (levelDiff === 2) return 60;
    return 40;
  }

  // Calculate location match
  calculateLocationMatch(userLocation, jobLocation) {
    if (!userLocation || !jobLocation) return 50; // Neutral score if location not specified
    
    const userLocLower = userLocation.toLowerCase();
    const jobLocLower = jobLocation.toLowerCase();

    if (jobLocLower === 'remote') return 100; // Remote jobs match everyone
    if (userLocLower === jobLocLower) return 100;
    if (userLocLower.includes(jobLocLower) || jobLocLower.includes(userLocLower)) return 80;
    
    return 50; // Default neutral score
  }

  // Calculate education match
  calculateEducationMatch(userEducation, jobEducation) {
    if (!userEducation || !jobEducation) return 50;
    
    const userEduLower = userEducation.toLowerCase();
    const jobEduLower = jobEducation.toLowerCase();

    if (userEduLower === jobEduLower) return 100;
    if (userEduLower.includes(jobEduLower) || jobEduLower.includes(userEduLower)) return 80;
    
    return 50;
  }

  // Calculate overall match score
  calculateOverallMatch(user, job) {
    const skillScore = this.calculateSkillMatch(user.profile?.skills || [], job.requiredSkills || []);
    const experienceScore = this.calculateExperienceMatch(user.profile?.experience || '', job.experienceLevel || '');
    const locationScore = this.calculateLocationMatch(user.profile?.location || '', job.location || '');
    // Technology jobs dataset doesn't have educationRequirements, so we'll use a default score
    const educationScore = 50; // Default neutral score

    // Check if user has skills - if yes, focus heavily on skills
    const hasSkills = user.profile?.skills && user.profile.skills.length > 0;
    const hasExperience = user.profile?.experience && user.profile.experience.trim() !== '';
    const hasLocation = user.profile?.location && user.profile.location.trim() !== '';

    let overallScore;

    if (hasSkills) {
      // If user has skills, give skills 80% weight, others 20%
      if (hasExperience && hasLocation) {
        // Full profile - balanced approach
        overallScore = (
          skillScore * 0.6 +
          experienceScore * 0.25 +
          locationScore * 0.15
        );
      } else if (hasExperience) {
        // Skills + Experience only
        overallScore = (
          skillScore * 0.75 +
          experienceScore * 0.25
        );
      } else if (hasLocation) {
        // Skills + Location only
        overallScore = (
          skillScore * 0.75 +
          locationScore * 0.25
        );
      } else {
        // Skills only - give skills 100% weight
        overallScore = skillScore;
      }
    } else {
      // No skills - use other factors with lower weights
      overallScore = (
        experienceScore * 0.5 +
        locationScore * 0.3 +
        educationScore * 0.2
      );
    }

    return Math.round(overallScore);
  }

  // Get recommended jobs for a user
  async getRecommendedJobs(userId, limit = 10, minMatch = 15) {
    try {
      const [jobs, users] = await Promise.all([
        this.loadJobs(),
        this.loadUsers()
      ]);

      const user = users.find(u => u.id === userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Check if user has skills
      const hasSkills = user.profile?.skills && user.profile.skills.length > 0;
      
      // Adjust minimum match based on whether user has skills
      const effectiveMinMatch = hasSkills ? Math.max(minMatch, 10) : minMatch;

      // Calculate match scores for all jobs
      const jobsWithScores = jobs
        .map(job => {
          const matchScore = this.calculateOverallMatch(user, job);
          return {
            ...job,
            matchScore,
            matchDetails: {
              skillMatch: this.calculateSkillMatch(user.profile?.skills || [], job.requiredSkills || []),
              experienceMatch: this.calculateExperienceMatch(user.profile?.experience || '', job.experienceLevel || ''),
              locationMatch: this.calculateLocationMatch(user.profile?.location || '', job.location || ''),
              educationMatch: 50 // Default score for technology jobs dataset
            }
          };
        })
        .filter(job => job.matchScore >= effectiveMinMatch) // Filter by minimum match score
        .sort((a, b) => b.matchScore - a.matchScore) // Sort by match score descending
        .slice(0, limit); // Limit results

      return {
        jobs: jobsWithScores,
        totalJobs: jobs.length,
        recommendedCount: jobsWithScores.length,
        userProfile: {
          skills: user.profile?.skills || [],
          experience: user.profile?.experience || '',
          location: user.profile?.location || '',
          education: user.profile?.education || ''
        }
      };
    } catch (error) {
      console.error('Error getting recommended jobs:', error);
      throw error;
    }
  }

  // Get match details for a specific job
  async getJobMatchDetails(userId, jobId) {
    try {
      const [jobs, users] = await Promise.all([
        this.loadJobs(),
        this.loadUsers()
      ]);

      const user = users.find(u => u.id === userId);
      const job = jobs.find(j => j.id === jobId);

      if (!user || !job) {
        throw new Error('User or job not found');
      }

      const matchScore = this.calculateOverallMatch(user, job);
      const skillMatch = this.calculateSkillMatch(user.profile?.skills || [], job.requiredSkills || []);
      const experienceMatch = this.calculateExperienceMatch(user.profile?.experience || '', job.experienceLevel || '');
      const locationMatch = this.calculateLocationMatch(user.profile?.location || '', job.location || '');
      const educationMatch = 50; // Default score for technology jobs dataset

      // Identify missing skills
      const userSkills = user.profile?.skills || [];
      const jobSkills = job.requiredSkills || [];
      const missingSkills = jobSkills.filter(skill => 
        !userSkills.some(userSkill => 
          userSkill.toLowerCase().includes(skill.toLowerCase()) || 
          skill.toLowerCase().includes(userSkill.toLowerCase())
        )
      );

      return {
        job,
        matchScore,
        matchDetails: {
          skillMatch,
          experienceMatch,
          locationMatch,
          educationMatch
        },
        skillGap: {
          missingSkills,
          userSkills,
          requiredSkills: jobSkills
        },
        recommendations: this.generateRecommendations(matchScore, missingSkills)
      };
    } catch (error) {
      console.error('Error getting job match details:', error);
      throw error;
    }
  }

  // Generate recommendations based on match score and missing skills
  generateRecommendations(matchScore, missingSkills) {
    const recommendations = [];

    if (matchScore < 50) {
      recommendations.push('Consider updating your profile with more relevant skills and experience');
    }

    if (missingSkills.length > 0) {
      recommendations.push(`Consider learning these skills: ${missingSkills.join(', ')}`);
    }

    if (matchScore >= 80) {
      recommendations.push('Great match! This position aligns well with your profile');
    }

    return recommendations;
  }

  // Search jobs with filters
  async searchJobs(userId, filters = {}) {
    try {
      const [jobs, users] = await Promise.all([
        this.loadJobs(),
        this.loadUsers()
      ]);

      const user = users.find(u => u.id === userId);
      if (!user) {
        throw new Error('User not found');
      }

      let filteredJobs = jobs; // Technology jobs dataset doesn't have status field

      // Apply filters
      if (filters.keyword) {
        const keyword = filters.keyword.toLowerCase();
        filteredJobs = filteredJobs.filter(job =>
          (job.title && job.title.toLowerCase().includes(keyword)) ||
          (job.company && job.company.toLowerCase().includes(keyword)) ||
          (job.description && job.description.toLowerCase().includes(keyword)) ||
          (job.requiredSkills && Array.isArray(job.requiredSkills) && 
           job.requiredSkills.some(skill => skill && skill.toLowerCase().includes(keyword)))
        );
      }

      if (filters.location) {
        const location = filters.location.toLowerCase();
        filteredJobs = filteredJobs.filter(job =>
          job.location && job.location.toLowerCase().includes(location)
        );
      }

      if (filters.jobType) {
        filteredJobs = filteredJobs.filter(job =>
          job.jobType && job.jobType.toLowerCase() === filters.jobType.toLowerCase()
        );
      }

      if (filters.experienceLevel) {
        filteredJobs = filteredJobs.filter(job =>
          job.experienceLevel && job.experienceLevel.toLowerCase() === filters.experienceLevel.toLowerCase()
        );
      }

      // Calculate match scores and sort
      const jobsWithScores = filteredJobs
        .map(job => {
          const matchScore = this.calculateOverallMatch(user, job);
          return {
            ...job,
            matchScore,
            matchDetails: {
              skillMatch: this.calculateSkillMatch(user.profile?.skills || [], job.requiredSkills || []),
              experienceMatch: this.calculateExperienceMatch(user.profile?.experience || '', job.experienceLevel || ''),
              locationMatch: this.calculateLocationMatch(user.profile?.location || '', job.location || ''),
              educationMatch: 50 // Default score for technology jobs dataset
            }
          };
        })
        .sort((a, b) => b.matchScore - a.matchScore);

      return {
        jobs: jobsWithScores,
        totalFound: jobsWithScores.length,
        filters: filters
      };
    } catch (error) {
      console.error('Error searching jobs:', error);
      throw error;
    }
  }
}

export default new JobRecommendationService(); 