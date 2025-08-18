// Recommendation Caching Service for Performance Optimization
import NodeCache from 'node-cache';

class RecommendationCache {
  constructor() {
    // Cache for user recommendations (5 minutes TTL)
    this.userRecommendationsCache = new NodeCache({ 
      stdTTL: 300, // 5 minutes
      checkperiod: 60 // Check for expired keys every minute
    });

    // Cache for job match details (10 minutes TTL)
    this.jobMatchCache = new NodeCache({ 
      stdTTL: 600, // 10 minutes
      checkperiod: 120 // Check for expired keys every 2 minutes
    });

    // Cache for skill gap analysis (15 minutes TTL)
    this.skillGapCache = new NodeCache({ 
      stdTTL: 900, // 15 minutes
      checkperiod: 180 // Check for expired keys every 3 minutes
    });

    // Job index for faster skill-based lookups
    this.jobIndex = new Map();
    
    // User profile cache (1 hour TTL)
    this.userProfileCache = new NodeCache({ 
      stdTTL: 3600, // 1 hour
      checkperiod: 300 // Check for expired keys every 5 minutes
    });

    console.log('🚀 Recommendation cache initialized');
  }

  // Generate cache key for user recommendations
  generateUserRecommendationsKey(userId, limit, minMatch) {
    return `user_recommendations_${userId}_${limit}_${minMatch}`;
  }

  // Generate cache key for job match details
  generateJobMatchKey(userId, jobId) {
    return `job_match_${userId}_${jobId}`;
  }

  // Generate cache key for skill gap analysis
  generateSkillGapKey(userId, jobId) {
    return `skill_gap_${userId}_${jobId}`;
  }

  // Generate cache key for user profile
  generateUserProfileKey(userId) {
    return `user_profile_${userId}`;
  }

  // Get cached user recommendations
  getUserRecommendations(userId, limit, minMatch) {
    const key = this.generateUserRecommendationsKey(userId, limit, minMatch);
    const cached = this.userRecommendationsCache.get(key);
    
    if (cached) {
      console.log(`📋 Cache HIT: User recommendations for ${userId}`);
      return cached;
    }
    
    console.log(`📋 Cache MISS: User recommendations for ${userId}`);
    return null;
  }

  // Set cached user recommendations
  setUserRecommendations(userId, limit, minMatch, recommendations) {
    const key = this.generateUserRecommendationsKey(userId, limit, minMatch);
    this.userRecommendationsCache.set(key, recommendations);
    console.log(`💾 Cached user recommendations for ${userId}`);
  }

  // Get cached job match details
  getJobMatch(userId, jobId) {
    const key = this.generateJobMatchKey(userId, jobId);
    const cached = this.jobMatchCache.get(key);
    
    if (cached) {
      console.log(`📋 Cache HIT: Job match for ${userId} - ${jobId}`);
      return cached;
    }
    
    console.log(`📋 Cache MISS: Job match for ${userId} - ${jobId}`);
    return null;
  }

  // Set cached job match details
  setJobMatch(userId, jobId, matchDetails) {
    const key = this.generateJobMatchKey(userId, jobId);
    this.jobMatchCache.set(key, matchDetails);
    console.log(`💾 Cached job match for ${userId} - ${jobId}`);
  }

  // Get cached skill gap analysis
  getSkillGap(userId, jobId) {
    const key = this.generateSkillGapKey(userId, jobId);
    const cached = this.skillGapCache.get(key);
    
    if (cached) {
      console.log(`📋 Cache HIT: Skill gap for ${userId} - ${jobId}`);
      return cached;
    }
    
    console.log(`📋 Cache MISS: Skill gap for ${userId} - ${jobId}`);
    return null;
  }

  // Set cached skill gap analysis
  setSkillGap(userId, jobId, skillGap) {
    const key = this.generateSkillGapKey(userId, jobId);
    this.skillGapCache.set(key, skillGap);
    console.log(`💾 Cached skill gap for ${userId} - ${jobId}`);
  }

  // Get cached user profile
  getUserProfile(userId) {
    const key = this.generateUserProfileKey(userId);
    const cached = this.userProfileCache.get(key);
    
    if (cached) {
      console.log(`📋 Cache HIT: User profile for ${userId}`);
      return cached;
    }
    
    console.log(`📋 Cache MISS: User profile for ${userId}`);
    return null;
  }

  // Set cached user profile
  setUserProfile(userId, profile) {
    const key = this.generateUserProfileKey(userId);
    this.userProfileCache.set(key, profile);
    console.log(`💾 Cached user profile for ${userId}`);
  }

  // Build job index for faster skill-based lookups
  buildJobIndex(jobs) {
    console.log('🔨 Building job index for faster lookups...');
    
    this.jobIndex.clear();
    
    jobs.forEach(job => {
      if (job.requirements) {
        const skills = job.requirements
          .split(',')
          .map(req => req.trim().toLowerCase())
          .filter(req => req.length > 0);
        
        skills.forEach(skill => {
          if (!this.jobIndex.has(skill)) {
            this.jobIndex.set(skill, []);
          }
          this.jobIndex.get(skill).push(job.id);
        });
      }
    });
    
    console.log(`✅ Job index built with ${this.jobIndex.size} skill entries`);
  }

  // Find candidate jobs based on user skills (faster than processing all jobs)
  findCandidateJobs(userSkills, allJobs) {
    if (!userSkills || userSkills.length === 0) {
      return allJobs; // Return all jobs if no skills specified
    }

    const candidateJobIds = new Set();
    
    userSkills.forEach(skill => {
      const skillName = typeof skill === 'string' ? skill.toLowerCase() : skill.name?.toLowerCase() || '';
      
      // Find jobs that require this skill
      if (this.jobIndex.has(skillName)) {
        this.jobIndex.get(skillName).forEach(jobId => {
          candidateJobIds.add(jobId);
        });
      }
      
      // Also check for partial matches
      this.jobIndex.forEach((jobIds, indexedSkill) => {
        if (skillName.includes(indexedSkill) || indexedSkill.includes(skillName)) {
          jobIds.forEach(jobId => {
            candidateJobIds.add(jobId);
          });
        }
      });
    });

    const candidateJobs = allJobs.filter(job => candidateJobIds.has(job.id));
    
    console.log(`🎯 Found ${candidateJobs.length} candidate jobs out of ${allJobs.length} total jobs`);
    
    return candidateJobs;
  }

  // Invalidate cache when user profile is updated
  invalidateUserCache(userId) {
    // Get all keys for this user
    const userRecommendationKeys = this.userRecommendationsCache.keys().filter(key => 
      key.includes(`user_recommendations_${userId}`)
    );
    
    const userJobMatchKeys = this.jobMatchCache.keys().filter(key => 
      key.includes(`job_match_${userId}`)
    );
    
    const userSkillGapKeys = this.skillGapCache.keys().filter(key => 
      key.includes(`skill_gap_${userId}`)
    );
    
    const userProfileKey = this.generateUserProfileKey(userId);

    // Delete all cached data for this user
    userRecommendationKeys.forEach(key => this.userRecommendationsCache.del(key));
    userJobMatchKeys.forEach(key => this.jobMatchCache.del(key));
    userSkillGapKeys.forEach(key => this.skillGapCache.del(key));
    this.userProfileCache.del(userProfileKey);

    console.log(`🗑️ Invalidated cache for user ${userId}:`, {
      recommendations: userRecommendationKeys.length,
      jobMatches: userJobMatchKeys.length,
      skillGaps: userSkillGapKeys.length,
      profile: 1
    });
  }

  // Invalidate cache when job is updated
  invalidateJobCache(jobId) {
    // Get all keys that include this job
    const jobMatchKeys = this.jobMatchCache.keys().filter(key => 
      key.includes(`_${jobId}`)
    );
    
    const skillGapKeys = this.skillGapCache.keys().filter(key => 
      key.includes(`_${jobId}`)
    );

    // Delete all cached data for this job
    jobMatchKeys.forEach(key => this.jobMatchCache.del(key));
    skillGapKeys.forEach(key => this.skillGapCache.del(key));

    console.log(`🗑️ Invalidated cache for job ${jobId}:`, {
      jobMatches: jobMatchKeys.length,
      skillGaps: skillGapKeys.length
    });
  }

  // Get cache statistics
  getCacheStats() {
    return {
      userRecommendations: {
        keys: this.userRecommendationsCache.keys().length,
        hits: this.userRecommendationsCache.getStats().hits,
        misses: this.userRecommendationsCache.getStats().misses,
        hitRate: this.userRecommendationsCache.getStats().hits / 
                (this.userRecommendationsCache.getStats().hits + this.userRecommendationsCache.getStats().misses) * 100
      },
      jobMatches: {
        keys: this.jobMatchCache.keys().length,
        hits: this.jobMatchCache.getStats().hits,
        misses: this.jobMatchCache.getStats().misses,
        hitRate: this.jobMatchCache.getStats().hits / 
                (this.jobMatchCache.getStats().hits + this.jobMatchCache.getStats().misses) * 100
      },
      skillGaps: {
        keys: this.skillGapCache.keys().length,
        hits: this.skillGapCache.getStats().hits,
        misses: this.skillGapCache.getStats().misses,
        hitRate: this.skillGapCache.getStats().hits / 
                (this.skillGapCache.getStats().hits + this.skillGapCache.getStats().misses) * 100
      },
      userProfiles: {
        keys: this.userProfileCache.keys().length,
        hits: this.userProfileCache.getStats().hits,
        misses: this.userProfileCache.getStats().misses,
        hitRate: this.userProfileCache.getStats().hits / 
                (this.userProfileCache.getStats().hits + this.userProfileCache.getStats().misses) * 100
      },
      jobIndex: {
        skillEntries: this.jobIndex.size
      }
    };
  }

  // Clear all caches
  clearAllCaches() {
    this.userRecommendationsCache.flushAll();
    this.jobMatchCache.flushAll();
    this.skillGapCache.flushAll();
    this.userProfileCache.flushAll();
    this.jobIndex.clear();
    
    console.log('🗑️ All recommendation caches cleared');
  }
}

// Export singleton instance
export default new RecommendationCache();
