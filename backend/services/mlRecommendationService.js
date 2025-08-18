// Machine Learning Recommendation Service
import fs from 'fs';
import path from 'path';

class MLRecommendationService {
  constructor() {
    this.userBehaviorData = [];
    this.modelWeights = {
      skillWeight: 0.4,
      educationWeight: 0.2,
      experienceWeight: 0.25,
      locationWeight: 0.05,
      salaryWeight: 0.05,
      seniorityWeight: 0.05
    };
    this.learningRate = 0.01;
    this.behaviorDataPath = path.join(__dirname, '../data/user_behavior.json');
    this.modelPath = path.join(__dirname, '../data/ml_model.json');
    
    this.loadBehaviorData();
    this.loadModel();
    
    console.log('🤖 ML Recommendation Service initialized');
  }

  // Load user behavior data from file
  loadBehaviorData() {
    try {
      if (fs.existsSync(this.behaviorDataPath)) {
        const data = fs.readFileSync(this.behaviorDataPath, 'utf8');
        this.userBehaviorData = JSON.parse(data);
        console.log(`📊 Loaded ${this.userBehaviorData.length} behavior records`);
      }
    } catch (error) {
      console.log('⚠️ No existing behavior data found, starting fresh');
      this.userBehaviorData = [];
    }
  }

  // Save user behavior data to file
  saveBehaviorData() {
    try {
      fs.writeFileSync(this.behaviorDataPath, JSON.stringify(this.userBehaviorData, null, 2));
      console.log('💾 Behavior data saved');
    } catch (error) {
      console.error('❌ Error saving behavior data:', error);
    }
  }

  // Load trained model weights
  loadModel() {
    try {
      if (fs.existsSync(this.modelPath)) {
        const data = fs.readFileSync(this.modelPath, 'utf8');
        const model = JSON.parse(data);
        this.modelWeights = model.weights;
        console.log('🤖 Loaded trained model weights');
      }
    } catch (error) {
      console.log('⚠️ No existing model found, using default weights');
    }
  }

  // Save trained model weights
  saveModel() {
    try {
      const model = {
        weights: this.modelWeights,
        lastUpdated: new Date().toISOString(),
        trainingDataSize: this.userBehaviorData.length
      };
      fs.writeFileSync(this.modelPath, JSON.stringify(model, null, 2));
      console.log('💾 Model weights saved');
    } catch (error) {
      console.error('❌ Error saving model:', error);
    }
  }

  // Record user behavior for training
  recordUserBehavior(userId, jobId, action, context = {}) {
    const behavior = {
      userId,
      jobId,
      action, // 'view', 'apply', 'save', 'ignore', 'like', 'dislike'
      timestamp: new Date().toISOString(),
      context: {
        userSkills: context.userSkills || [],
        userLocation: context.userLocation || '',
        userSeniority: context.userSeniority || 'entry',
        jobCategory: context.jobCategory || '',
        jobLocation: context.jobLocation || '',
        jobLevel: context.jobLevel || 'entry',
        matchScore: context.matchScore || 0,
        ...context
      }
    };

    this.userBehaviorData.push(behavior);
    
    // Keep only last 10000 records to prevent memory issues
    if (this.userBehaviorData.length > 10000) {
      this.userBehaviorData = this.userBehaviorData.slice(-10000);
    }

    this.saveBehaviorData();
    console.log(`📝 Recorded behavior: ${action} for job ${jobId} by user ${userId}`);
  }

  // Extract features from user profile and job
  extractFeatures(userProfile, job) {
    const features = {
      skillMatch: this.calculateSkillMatchScore(userProfile.skills, job.requirements || ''),
      educationMatch: this.calculateEducationMatchScore(userProfile.education, job.requirements || ''),
      experienceMatch: this.calculateExperienceMatchScore(userProfile.experience, job.requirements || ''),
      locationMatch: this.calculateLocationMatchScore(userProfile.location, job.location || ''),
      salaryMatch: this.calculateSalaryMatchScore(userProfile.preferredSalary, job.salary || ''),
      seniorityMatch: this.calculateSeniorityMatchScore(userProfile.seniorityLevel, job.level || 'entry'),
      jobCategory: this.encodeJobCategory(job.category || 'general'),
      userSeniority: this.encodeSeniority(userProfile.seniorityLevel),
      jobLevel: this.encodeSeniority(job.level || 'entry')
    };

    return features;
  }

  // Calculate skill match score
  calculateSkillMatchScore(userSkills, jobRequirements) {
    if (!userSkills || userSkills.length === 0 || !jobRequirements) return 0;
    
    const jobSkills = jobRequirements.split(',').map(s => s.trim().toLowerCase());
    const userSkillNames = userSkills.map(s => 
      typeof s === 'string' ? s.toLowerCase() : s.name?.toLowerCase() || ''
    );

    let matches = 0;
    jobSkills.forEach(jobSkill => {
      if (userSkillNames.some(userSkill => 
        userSkill.includes(jobSkill) || jobSkill.includes(userSkill)
      )) {
        matches++;
      }
    });

    return matches / Math.max(jobSkills.length, 1);
  }

  // Calculate education match score
  calculateEducationMatchScore(userEducation, jobRequirements) {
    if (!userEducation || userEducation.length === 0 || !jobRequirements) return 0;
    
    const educationKeywords = ['bachelor', 'master', 'phd', 'degree', 'computer science', 'engineering'];
    const userEducationText = userEducation.map(edu => 
      `${edu.degree || edu} ${edu.field || ''}`
    ).join(' ').toLowerCase();
    
    const jobReqLower = jobRequirements.toLowerCase();
    
    let matches = 0;
    educationKeywords.forEach(keyword => {
      if (userEducationText.includes(keyword) && jobReqLower.includes(keyword)) {
        matches++;
      }
    });

    return matches / Math.max(educationKeywords.length, 1);
  }

  // Calculate experience match score
  calculateExperienceMatchScore(userExperience, jobRequirements) {
    if (!userExperience || userExperience.length === 0 || !jobRequirements) return 0;
    
    const userExpText = userExperience.map(exp => 
      `${exp.title || ''} ${exp.description || ''}`
    ).join(' ').toLowerCase();
    
    const jobReqLower = jobRequirements.toLowerCase();
    const jobKeywords = jobReqLower.split(/\s+/).filter(word => word.length > 3);
    
    let matches = 0;
    jobKeywords.forEach(keyword => {
      if (userExpText.includes(keyword)) {
        matches++;
      }
    });

    return matches / Math.max(jobKeywords.length, 1);
  }

  // Calculate location match score
  calculateLocationMatchScore(userLocation, jobLocation) {
    if (!userLocation || !jobLocation) return 0;
    
    const userLocLower = userLocation.toLowerCase();
    const jobLocLower = jobLocation.toLowerCase();
    
    if (userLocLower === jobLocLower) return 1;
    
    const userParts = userLocLower.split(',').map(part => part.trim());
    const jobParts = jobLocLower.split(',').map(part => part.trim());
    
    let matches = 0;
    userParts.forEach(userPart => {
      if (jobParts.includes(userPart) && userPart.length > 0) {
        matches++;
      }
    });

    return matches > 0 ? 0.5 : 0;
  }

  // Calculate salary match score
  calculateSalaryMatchScore(userPreferredSalary, jobSalary) {
    if (!userPreferredSalary || !jobSalary) return 0.5;
    
    // Simple salary range matching
    const userNumbers = userPreferredSalary.match(/\d+/g);
    const jobNumbers = jobSalary.match(/\d+/g);
    
    if (!userNumbers || !jobNumbers) return 0.5;
    
    const userAvg = userNumbers.reduce((sum, num) => sum + parseInt(num), 0) / userNumbers.length;
    const jobAvg = jobNumbers.reduce((sum, num) => sum + parseInt(num), 0) / jobNumbers.length;
    
    const ratio = Math.min(userAvg, jobAvg) / Math.max(userAvg, jobAvg);
    return ratio;
  }

  // Calculate seniority match score
  calculateSeniorityMatchScore(userSeniority, jobLevel) {
    if (!userSeniority || !jobLevel) return 0.5;
    
    const seniorityLevels = {
      'entry': 1, 'junior': 2, 'mid': 3, 'senior': 4, 'lead': 5, 'principal': 6, 'architect': 7
    };
    
    const userLevel = seniorityLevels[userSeniority.toLowerCase()] || 1;
    const jobSeniority = seniorityLevels[jobLevel.toLowerCase()] || 1;
    
    const levelDifference = Math.abs(userLevel - jobSeniority);
    const maxDifference = Math.max(...Object.values(seniorityLevels)) - Math.min(...Object.values(seniorityLevels));
    
    return Math.max(0, 1 - (levelDifference / maxDifference));
  }

  // Encode job category as numeric feature
  encodeJobCategory(category) {
    const categories = {
      'software-development': 1,
      'data-science': 2,
      'design': 3,
      'marketing': 4,
      'general': 0
    };
    
    return categories[category] || 0;
  }

  // Encode seniority level as numeric feature
  encodeSeniority(seniority) {
    const levels = {
      'entry': 1,
      'junior': 2,
      'mid': 3,
      'senior': 4,
      'lead': 5,
      'principal': 6,
      'architect': 7
    };
    
    return levels[seniority?.toLowerCase()] || 1;
  }

  // Predict user preference for a job using ML model
  predictUserPreference(userProfile, job) {
    const features = this.extractFeatures(userProfile, job);
    
    // Calculate weighted score using learned weights
    const prediction = 
      features.skillMatch * this.modelWeights.skillWeight +
      features.educationMatch * this.modelWeights.educationWeight +
      features.experienceMatch * this.modelWeights.experienceWeight +
      features.locationMatch * this.modelWeights.locationWeight +
      features.salaryMatch * this.modelWeights.salaryWeight +
      features.seniorityMatch * this.modelWeights.seniorityWeight;

    return {
      score: Math.min(Math.max(prediction, 0), 1), // Clamp between 0 and 1
      confidence: this.calculateConfidence(features),
      features
    };
  }

  // Calculate prediction confidence based on feature availability
  calculateConfidence(features) {
    const availableFeatures = Object.values(features).filter(f => f > 0).length;
    const totalFeatures = Object.keys(features).length;
    return availableFeatures / totalFeatures;
  }

  // Train the model using recorded behavior data
  trainModel() {
    if (this.userBehaviorData.length < 10) {
      console.log('⚠️ Not enough training data, need at least 10 records');
      return;
    }

    console.log('🎯 Training ML model with', this.userBehaviorData.length, 'behavior records');

    // Group behavior by user for personalized training
    const userBehaviors = {};
    this.userBehaviorData.forEach(behavior => {
      if (!userBehaviors[behavior.userId]) {
        userBehaviors[behavior.userId] = [];
      }
      userBehaviors[behavior.userId].push(behavior);
    });

    // Calculate weight adjustments based on user behavior
    const weightAdjustments = {
      skillWeight: 0,
      educationWeight: 0,
      experienceWeight: 0,
      locationWeight: 0,
      salaryWeight: 0,
      seniorityWeight: 0
    };

    let totalAdjustments = 0;

    Object.values(userBehaviors).forEach(behaviors => {
      behaviors.forEach(behavior => {
        const features = behavior.context;
        const action = behavior.action;
        
        // Determine target score based on action
        let targetScore = 0.5; // neutral
        if (action === 'apply' || action === 'like') targetScore = 1.0;
        else if (action === 'ignore' || action === 'dislike') targetScore = 0.0;
        else if (action === 'view') targetScore = 0.7;
        else if (action === 'save') targetScore = 0.8;

        // Calculate current prediction
        const currentScore = 
          features.skillMatch * this.modelWeights.skillWeight +
          features.educationMatch * this.modelWeights.educationWeight +
          features.experienceMatch * this.modelWeights.experienceWeight +
          features.locationMatch * this.modelWeights.locationWeight +
          features.salaryMatch * this.modelWeights.salaryWeight +
          features.seniorityMatch * this.modelWeights.seniorityWeight;

        // Calculate error
        const error = targetScore - currentScore;

        // Update weight adjustments
        weightAdjustments.skillWeight += error * features.skillMatch;
        weightAdjustments.educationWeight += error * features.educationMatch;
        weightAdjustments.experienceWeight += error * features.experienceMatch;
        weightAdjustments.locationWeight += error * features.locationMatch;
        weightAdjustments.salaryWeight += error * features.salaryMatch;
        weightAdjustments.seniorityWeight += error * features.seniorityMatch;

        totalAdjustments++;
      });
    });

    // Apply weight adjustments
    if (totalAdjustments > 0) {
      Object.keys(weightAdjustments).forEach(key => {
        this.modelWeights[key] += (weightAdjustments[key] / totalAdjustments) * this.learningRate;
        // Ensure weights stay positive
        this.modelWeights[key] = Math.max(0, this.modelWeights[key]);
      });

      // Normalize weights to sum to 1
      const totalWeight = Object.values(this.modelWeights).reduce((sum, weight) => sum + weight, 0);
      Object.keys(this.modelWeights).forEach(key => {
        this.modelWeights[key] /= totalWeight;
      });

      this.saveModel();
      console.log('✅ Model training completed');
      console.log('📊 Updated weights:', this.modelWeights);
    }
  }

  // Get ML-based recommendations
  getMLRecommendations(userProfile, jobs, limit = 10) {
    if (this.userBehaviorData.length < 5) {
      console.log('⚠️ Not enough training data for ML recommendations, using rule-based');
      return jobs.slice(0, limit);
    }

    console.log('🤖 Generating ML-based recommendations');

    const jobsWithPredictions = jobs.map(job => {
      const prediction = this.predictUserPreference(userProfile, job);
      
      return {
        ...job,
        mlScore: prediction.score,
        mlConfidence: prediction.confidence,
        mlFeatures: prediction.features
      };
    });

    // Sort by ML score and confidence
    const sortedJobs = jobsWithPredictions
      .sort((a, b) => {
        // Primary sort by ML score
        if (Math.abs(a.mlScore - b.mlScore) > 0.1) {
          return b.mlScore - a.mlScore;
        }
        // Secondary sort by confidence
        return b.mlConfidence - a.mlConfidence;
      })
      .slice(0, limit);

    console.log(`✅ Generated ${sortedJobs.length} ML-based recommendations`);
    
    return sortedJobs;
  }

  // Get model performance metrics
  getModelMetrics() {
    if (this.userBehaviorData.length === 0) {
      return {
        totalRecords: 0,
        message: 'No training data available'
      };
    }

    const recentBehaviors = this.userBehaviorData.slice(-100); // Last 100 behaviors
    const predictions = recentBehaviors.map(behavior => {
      const features = behavior.context;
      const predictedScore = 
        features.skillMatch * this.modelWeights.skillWeight +
        features.educationMatch * this.modelWeights.educationWeight +
        features.experienceMatch * this.modelWeights.experienceWeight +
        features.locationMatch * this.modelWeights.locationWeight +
        features.salaryMatch * this.modelWeights.salaryWeight +
        features.seniorityMatch * this.modelWeights.seniorityWeight;

      let actualScore = 0.5;
      if (behavior.action === 'apply' || behavior.action === 'like') actualScore = 1.0;
      else if (behavior.action === 'ignore' || behavior.action === 'dislike') actualScore = 0.0;
      else if (behavior.action === 'view') actualScore = 0.7;
      else if (behavior.action === 'save') actualScore = 0.8;

      return { predicted: predictedScore, actual: actualScore };
    });

    const mse = predictions.reduce((sum, pred) => 
      sum + Math.pow(pred.predicted - pred.actual, 2), 0
    ) / predictions.length;

    const mae = predictions.reduce((sum, pred) => 
      sum + Math.abs(pred.predicted - pred.actual), 0
    ) / predictions.length;

    return {
      totalRecords: this.userBehaviorData.length,
      recentRecords: recentBehaviors.length,
      meanSquaredError: mse,
      meanAbsoluteError: mae,
      accuracy: predictions.filter(pred => 
        Math.abs(pred.predicted - pred.actual) < 0.2
      ).length / predictions.length,
      weights: this.modelWeights
    };
  }

  // Reset model to default weights
  resetModel() {
    this.modelWeights = {
      skillWeight: 0.4,
      educationWeight: 0.2,
      experienceWeight: 0.25,
      locationWeight: 0.05,
      salaryWeight: 0.05,
      seniorityWeight: 0.05
    };
    this.saveModel();
    console.log('🔄 Model reset to default weights');
  }
}

// Export singleton instance
export default new MLRecommendationService();
