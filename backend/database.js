import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database file paths
const DB_DIR = path.join(__dirname, 'data');
const BACKUP_DIR = path.join(__dirname, '..', 'backup');
const USERS_FILE = path.join(DB_DIR, 'users.json');
const JOBS_FILE = path.join(DB_DIR, 'jobs.json');
const COMPANIES_FILE = path.join(DB_DIR, 'companies.json');
const ACTIVITIES_FILE = path.join(DB_DIR, 'activities.json');

console.log('Database paths:');
console.log('DB_DIR:', DB_DIR);
console.log('BACKUP_DIR:', BACKUP_DIR);
console.log('JOBS_FILE:', JOBS_FILE);
console.log('JOBS_FILE exists:', fs.existsSync(JOBS_FILE));

// Ensure data and backup directories exist
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// Initialize database files if they don't exist
const initializeDB = () => {
  const files = [
    { path: USERS_FILE, default: [] },
    { path: JOBS_FILE, default: [] },
    { path: COMPANIES_FILE, default: [] },
    { path: ACTIVITIES_FILE, default: [] }
  ];

  files.forEach(file => {
    if (!fs.existsSync(file.path)) {
      console.log(`Initializing ${file.path}`);
      fs.writeFileSync(file.path, JSON.stringify(file.default, null, 2));
    }
  });
};

// Create timestamped backup
const createBackup = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = path.basename(filePath, '.json');
      const backupPath = path.join(BACKUP_DIR, `${fileName}_backup_${timestamp}.json`);
      
      fs.copyFileSync(filePath, backupPath);
      console.log(`Backup created: ${backupPath}`);
      return backupPath;
    }
  } catch (error) {
    console.error('Backup creation failed:', error);
  }
  return null;
};

// Read data from file with enhanced error handling
const readData = (filePath) => {
  try {
    console.log('Reading file:', filePath);
    
    if (!fs.existsSync(filePath)) {
      console.log('File does not exist, creating empty file');
      fs.writeFileSync(filePath, JSON.stringify([], null, 2));
      return [];
    }
    
    const data = fs.readFileSync(filePath, 'utf8');
    console.log('Raw file data length:', data.length);
    
    if (!data || data.trim() === '') {
      console.log('File is empty, returning empty array');
      return [];
    }
    
    const parsed = JSON.parse(data);
    console.log('File read successfully, data length:', Array.isArray(parsed) ? parsed.length : 'not array');
    
    // Validate data structure
    if (!Array.isArray(parsed)) {
      console.error('Data is not an array, returning empty array');
      return [];
    }
    
    return parsed;
  } catch (error) {
    console.error('Error reading file:', filePath, error);
    
    // Try to restore from backup if main file is corrupted
    if (error instanceof SyntaxError) {
      console.log('JSON parsing error, attempting to restore from backup...');
      const restored = restoreFromBackup(filePath);
      if (restored) {
        return restored;
      }
    }
    
    return [];
  }
};

// Restore data from latest backup
const restoreFromBackup = (filePath) => {
  try {
    const fileName = path.basename(filePath, '.json');
    const backupFiles = fs.readdirSync(BACKUP_DIR)
      .filter(file => file.startsWith(`${fileName}_backup_`))
      .sort()
      .reverse();
    
    if (backupFiles.length > 0) {
      const latestBackup = path.join(BACKUP_DIR, backupFiles[0]);
      console.log(`Restoring from backup: ${latestBackup}`);
      
      const backupData = fs.readFileSync(latestBackup, 'utf8');
      const parsed = JSON.parse(backupData);
      
      // Write restored data back to main file
      fs.writeFileSync(filePath, JSON.stringify(parsed, null, 2));
      console.log('Data restored successfully');
      
      return parsed;
    }
  } catch (error) {
    console.error('Backup restoration failed:', error);
  }
  return null;
};

// Write data to file with enhanced safety
const writeData = (filePath, data) => {
  try {
    console.log('Writing file:', filePath, 'Data length:', Array.isArray(data) ? data.length : 'not array');
    
    if (!Array.isArray(data)) {
      console.error('Data is not an array, cannot write to file');
      throw new Error('Data must be an array');
    }
    
    // Create backup before writing
    createBackup(filePath);
    
    const jsonString = JSON.stringify(data, null, 2);
    console.log('JSON string length:', jsonString.length);
    
    // Check if file exists and is writable
    if (fs.existsSync(filePath)) {
      try {
        fs.accessSync(filePath, fs.constants.W_OK);
        console.log('File is writable');
      } catch (accessError) {
        console.error('File is not writable:', accessError.message);
        throw new Error('File is not writable');
      }
    }
    
    // Write to temporary file first, then rename (atomic write)
    const tempPath = filePath + '.tmp';
    fs.writeFileSync(tempPath, jsonString);
    fs.renameSync(tempPath, filePath);
    
    console.log('File written successfully');
    
    // Clean up old backups (keep last 10)
    cleanupOldBackups(filePath);
    
  } catch (error) {
    console.error('Error writing file:', filePath, error);
    console.error('Error details:', error.message, error.code);
    throw error;
  }
};

// Clean up old backups
const cleanupOldBackups = (filePath) => {
  try {
    const fileName = path.basename(filePath, '.json');
    const backupFiles = fs.readdirSync(BACKUP_DIR)
      .filter(file => file.startsWith(`${fileName}_backup_`))
      .sort()
      .reverse();
    
    // Keep only the last 10 backups
    if (backupFiles.length > 10) {
      const filesToDelete = backupFiles.slice(10);
      filesToDelete.forEach(file => {
        const filePath = path.join(BACKUP_DIR, file);
        fs.unlinkSync(filePath);
        console.log(`Deleted old backup: ${file}`);
      });
    }
  } catch (error) {
    console.error('Backup cleanup failed:', error);
  }
};

// Generate unique ID
const generateId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

// Data validation functions
const validateUser = (user) => {
  const required = ['fullName', 'email', 'password', 'role'];
  const missing = required.filter(field => !user[field]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required fields: ${missing.join(', ')}`);
  }
  
  if (!['employer', 'job_seeker'].includes(user.role)) {
    throw new Error('Invalid role');
  }
  
  return true;
};

const validateJob = (job) => {
  const required = ['title', 'company', 'location', 'description', 'employer'];
  const missing = required.filter(field => !job[field]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required fields: ${missing.join(', ')}`);
  }
  
  return true;
};

// Enhanced database operations
const UserDB = {
  findAll: () => {
    return readData(USERS_FILE);
  },
  
  findById: (id) => {
    const users = readData(USERS_FILE);
    return users.find(user => user.id === id);
  },
  
  findByEmail: (email) => {
    const users = readData(USERS_FILE);
    return users.find(user => user.email === email);
  },
  
  create: (userData) => {
    const users = readData(USERS_FILE);
    
    // Validate user data
    validateUser(userData);
    
    // Check if email already exists
    if (users.find(user => user.email === userData.email)) {
      throw new Error('Email already exists');
    }
    
    const newUser = {
      id: generateId(),
      ...userData,
      isActive: true,
      emailVerified: false,
      profile: {
        bio: '',
        location: '',
        skills: [],
        experience: '',
        education: '',
        linkedin: '',
        github: '',
        resume: ''
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    users.push(newUser);
    writeData(USERS_FILE, users);
    
    return newUser;
  },
  
  update: (id, updates) => {
    const users = readData(USERS_FILE);
    const userIndex = users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    
    users[userIndex] = {
      ...users[userIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    writeData(USERS_FILE, users);
    return users[userIndex];
  },
  
  delete: (id) => {
    const users = readData(USERS_FILE);
    const filteredUsers = users.filter(user => user.id !== id);
    
    if (filteredUsers.length === users.length) {
      throw new Error('User not found');
    }
    
    writeData(USERS_FILE, filteredUsers);
    return true;
  },
  
  findByResetToken: (token) => {
    const users = readData(USERS_FILE);
    return users.find(user => user.resetToken === token);
  }
};

// Company Database Operations
const CompanyDB = {
  getAll: () => readData(COMPANIES_FILE),
  
  findById: (id) => {
    const companies = readData(COMPANIES_FILE);
    return companies.find(company => company.id === id);
  },
  
  create: (companyData) => {
    const companies = readData(COMPANIES_FILE);
    const newCompany = {
      id: generateId(),
      ...companyData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    companies.push(newCompany);
    writeData(COMPANIES_FILE, companies);
    
    return newCompany;
  },
  
  update: (id, updates) => {
    const companies = readData(COMPANIES_FILE);
    const companyIndex = companies.findIndex(company => company.id === id);
    
    if (companyIndex === -1) {
      throw new Error('Company not found');
    }
    
    companies[companyIndex] = {
      ...companies[companyIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    writeData(COMPANIES_FILE, companies);
    return companies[companyIndex];
  },
  
  delete: (id) => {
    const companies = readData(COMPANIES_FILE);
    const filteredCompanies = companies.filter(company => company.id !== id);
    
    if (filteredCompanies.length === companies.length) {
      throw new Error('Company not found');
    }
    
    writeData(COMPANIES_FILE, filteredCompanies);
    return true;
  }
};

// Activity Database Operations
const ActivityDB = {
  getAll: () => readData(ACTIVITIES_FILE),
  
  findByUserId: (userId) => {
    const activities = readData(ACTIVITIES_FILE);
    return activities
      .filter(activity => activity.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  
  create: (activityData) => {
    const activities = readData(ACTIVITIES_FILE);
    const newActivity = {
      id: generateId(),
      ...activityData,
      createdAt: new Date().toISOString()
    };
    
    activities.push(newActivity);
    writeData(ACTIVITIES_FILE, activities);
    
    return newActivity;
  },
  
  // Create application status change activity
  createApplicationStatusActivity: (userId, jobId, jobTitle, companyName, oldStatus, newStatus, applicationId) => {
    const activityData = {
      userId,
      type: 'application_status_change',
      title: `Application Status Updated`,
      description: `Your application for "${jobTitle}" at ${companyName} has been ${newStatus === 'hired' ? 'accepted' : newStatus === 'rejected' ? 'rejected' : 'updated'} to ${newStatus.replace('_', ' ')}`,
      jobId,
      applicationId,
      oldStatus,
      newStatus,
      jobTitle,
      companyName,
      icon: newStatus === 'hired' ? '🎉' : newStatus === 'rejected' ? '❌' : '📝',
      priority: newStatus === 'hired' ? 'high' : newStatus === 'rejected' ? 'medium' : 'low'
    };
    
    return ActivityDB.create(activityData);
  },
  
  // Create job application activity
  createJobApplicationActivity: (userId, jobId, jobTitle, companyName, applicationId) => {
    const activityData = {
      userId,
      type: 'job_application',
      title: `Job Application Submitted`,
      description: `You applied for "${jobTitle}" at ${companyName}`,
      jobId,
      applicationId,
      jobTitle,
      companyName,
      icon: '📝',
      priority: 'low'
    };
    
    return ActivityDB.create(activityData);
  },
  
  // Create new job recommendation activity
  createJobRecommendationActivity: (userId, jobId, jobTitle, companyName) => {
    const activityData = {
      userId,
      type: 'job_recommendation',
      title: `New Job Recommendation`,
      description: `A new job "${jobTitle}" at ${companyName} matches your profile`,
      jobId,
      jobTitle,
      companyName,
      icon: '🎯',
      priority: 'medium'
    };
    
    return ActivityDB.create(activityData);
  },
  
  // Mark activity as read
  markAsRead: (activityId) => {
    const activities = readData(ACTIVITIES_FILE);
    const activityIndex = activities.findIndex(activity => activity.id === activityId);
    
    if (activityIndex !== -1) {
      activities[activityIndex].read = true;
      activities[activityIndex].readAt = new Date().toISOString();
      writeData(ACTIVITIES_FILE, activities);
      return activities[activityIndex];
    }
    
    return null;
  },
  
  // Mark all activities as read for a user
  markAllAsRead: (userId) => {
    const activities = readData(ACTIVITIES_FILE);
    const updated = activities.map(activity => {
      if (activity.userId === userId && !activity.read) {
        return {
          ...activity,
          read: true,
          readAt: new Date().toISOString()
        };
      }
      return activity;
    });
    
    writeData(ACTIVITIES_FILE, updated);
    return updated.filter(activity => activity.userId === userId);
  },
  
  // Get unread count for a user
  getUnreadCount: (userId) => {
    const activities = readData(ACTIVITIES_FILE);
    return activities.filter(activity => activity.userId === userId && !activity.read).length;
  }
};

const JobDB = {
  findAll: () => {
    return readData(JOBS_FILE);
  },
  
  findById: (id) => {
    const jobs = readData(JOBS_FILE);
    return jobs.find(job => job.id === id);
  },
  
  findByEmployer: (employerId) => {
    const jobs = readData(JOBS_FILE);
    return jobs.filter(job => job.employer === employerId);
  },
  
  create: (jobData) => {
    const jobs = readData(JOBS_FILE);
    
    // Validate job data
    validateJob(jobData);
    
    const newJob = {
      id: generateId(),
      ...jobData,
      status: 'active',
      applications: [],
      views: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    jobs.push(newJob);
    writeData(JOBS_FILE, jobs);
    
    return newJob;
  },
  
  update: (id, updates) => {
    const jobs = readData(JOBS_FILE);
    const jobIndex = jobs.findIndex(job => job.id === id);
    
    if (jobIndex === -1) {
      throw new Error('Job not found');
    }
    
    jobs[jobIndex] = {
      ...jobs[jobIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    writeData(JOBS_FILE, jobs);
    return jobs[jobIndex];
  },
  
  delete: (id) => {
    const jobs = readData(JOBS_FILE);
    const filteredJobs = jobs.filter(job => job.id !== id);
    
    if (filteredJobs.length === jobs.length) {
      throw new Error('Job not found');
    }
    
    writeData(JOBS_FILE, filteredJobs);
    return true;
  },
  
  addApplication: (jobId, applicationData) => {
    const jobs = readData(JOBS_FILE);
    const jobIndex = jobs.findIndex(job => job.id === jobId);
    
    if (jobIndex === -1) {
      throw new Error('Job not found');
    }
    
    // Initialize applications array if it doesn't exist
    if (!jobs[jobIndex].applications) {
      jobs[jobIndex].applications = [];
    }
    
    // Add the application
    jobs[jobIndex].applications.push(applicationData);
    
    // Update the job
    jobs[jobIndex].updatedAt = new Date().toISOString();
    
    writeData(JOBS_FILE, jobs);
    return jobs[jobIndex];
  },
  
  updateApplicationStatus: (jobId, applicationId, status) => {
    const jobs = readData(JOBS_FILE);
    const jobIndex = jobs.findIndex(job => job.id === jobId);
    
    if (jobIndex === -1) {
      throw new Error('Job not found');
    }
    
    if (!jobs[jobIndex].applications) {
      throw new Error('No applications found for this job');
    }
    
    const applicationIndex = jobs[jobIndex].applications.findIndex(app => app.id === applicationId);
    
    if (applicationIndex === -1) {
      throw new Error('Application not found');
    }
    
    jobs[jobIndex].applications[applicationIndex].status = status;
    jobs[jobIndex].applications[applicationIndex].updatedAt = new Date().toISOString();
    jobs[jobIndex].updatedAt = new Date().toISOString();
    
    writeData(JOBS_FILE, jobs);
    return jobs[jobIndex].applications[applicationIndex];
  }
};

// Initialize database on import
initializeDB();

export { UserDB, JobDB, CompanyDB, ActivityDB, readData, writeData, createBackup, generateId }; 