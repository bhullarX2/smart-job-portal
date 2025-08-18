import { JobDB, CompanyDB, UserDB, ActivityDB } from '../database.js';
import { sendApplicationStatusEmail, sendNewJobNotification, sendJobRecommendationEmail } from '../services/emailService.js';

// Create Job
const createJob = async (req, res) => {
  try {
    const jobData = {
      ...req.body,
      employer: req.user.id,
      status: 'active',
      applications: [],
      views: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Handle company creation/lookup
    let companyId = jobData.company;
    if (jobData.company && typeof jobData.company === 'string') {
      // Check if company exists by name
      const companies = await CompanyDB.getAll();
      let existingCompany = companies.find(c => c.name.toLowerCase() === jobData.company.toLowerCase());
      
      if (!existingCompany) {
        // Create new company if it doesn't exist
        const newCompanyData = {
          name: jobData.company,
          industry: jobData.industry || 'Technology',
          location: jobData.location || '',
          website: '',
          description: `Company created automatically when job "${jobData.title}" was posted`,
          size: 'medium',
          owner: req.user.id,
          status: 'active',
          totalJobs: 0,
          activeJobs: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        const newCompany = await CompanyDB.create(newCompanyData);
        companyId = newCompany.id;
        console.log(`✅ Created new company: ${newCompany.name} (ID: ${newCompany.id})`);
      } else {
        companyId = existingCompany.id;
        console.log(`✅ Found existing company: ${existingCompany.name} (ID: ${existingCompany.id})`);
      }
    }

    // Update job data with company ID
    const updatedJobData = {
      ...jobData,
      company: companyId
    };

    const job = await JobDB.create(updatedJobData);

    // Update company job counts if company exists
    if (companyId) {
      const company = await CompanyDB.findById(companyId);
      if (company) {
        company.totalJobs = (company.totalJobs || 0) + 1;
        company.activeJobs = (company.activeJobs || 0) + 1;
        await CompanyDB.update(companyId, company);
      }
    }

    // Send notifications to relevant job seekers (in background)
    try {
      const allUsers = UserDB.getAll();
      const jobSeekers = allUsers.filter(user => 
        user.role === 'job_seeker' && 
        user.isActive && 
        user.email
      );

      if (jobSeekers.length > 0) {
        console.log(`📧 Sending new job notifications to ${jobSeekers.length} job seekers`);
        
        const notificationResult = await sendNewJobNotification(job, jobSeekers);
        
        if (notificationResult.success) {
          console.log(`✅ New job notifications sent: ${notificationResult.sent} successful, ${notificationResult.failed} failed`);
        } else {
          console.log('⚠️ Failed to send new job notifications:', notificationResult.message);
        }
      }
    } catch (notificationError) {
      console.error('❌ Error sending new job notifications:', notificationError);
      // Don't fail the request if notifications fail
    }

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      data: job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get All Jobs (with filters)
const getJobs = async (req, res) => {
  try {
    console.log('🔍 Job search request:', req.query);
    
    const {
      page = 1,
      limit = 10,
      search,
      keyword,
      location,
      jobType,
      experience,
      remote,
      company,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    let jobs = await JobDB.findAll();
    console.log('📊 Total jobs loaded:', jobs.length);
    
    // Technology jobs dataset doesn't have status field, so we don't filter by status

    // Search filter - improved for better matching
    const searchTerm = (search || keyword || '').toLowerCase().trim();
    if (searchTerm) {
      console.log('🔎 Searching for:', searchTerm);
      jobs = jobs.filter(job => {
        // Check title
        if (job.title && job.title.toLowerCase().includes(searchTerm)) {
          console.log(`✅ Title match: ${job.title}`);
          return true;
        }
        
        // Check description
        if (job.description && job.description.toLowerCase().includes(searchTerm)) {
          console.log(`✅ Description match: ${job.title}`);
          return true;
        }
        
        // Check company
        if (job.company && job.company.toLowerCase().includes(searchTerm)) {
          console.log(`✅ Company match: ${job.title} at ${job.company}`);
          return true;
        }
        
        // Check requirements (both string and array formats)
        if (job.requirements) {
          if (typeof job.requirements === 'string' && job.requirements.toLowerCase().includes(searchTerm)) {
            console.log(`✅ Requirements string match: ${job.title}`);
            return true;
          } else if (Array.isArray(job.requirements) && job.requirements.some(req => 
            req && req.toLowerCase().includes(searchTerm)
          )) {
            console.log(`✅ Requirements array match: ${job.title}`);
            return true;
          }
        }
        
        // Check required skills (array format)
        if (job.requiredSkills && Array.isArray(job.requiredSkills)) {
          if (job.requiredSkills.some(skill => 
            skill && skill.toLowerCase().includes(searchTerm)
          )) {
            console.log(`✅ Required skills match: ${job.title}`);
            return true;
          }
        }
        
        // Check responsibilities
        if (job.responsibilities && job.responsibilities.toLowerCase().includes(searchTerm)) {
          console.log(`✅ Responsibilities match: ${job.title}`);
          return true;
        }
        
        // Check benefits
        if (job.benefits && job.benefits.toLowerCase().includes(searchTerm)) {
          console.log(`✅ Benefits match: ${job.title}`);
          return true;
        }
        
        // Check additional info
        if (job.additionalInfo && job.additionalInfo.toLowerCase().includes(searchTerm)) {
          console.log(`✅ Additional info match: ${job.title}`);
          return true;
        }
        
        // Check industry
        if (job.industry && job.industry.toLowerCase().includes(searchTerm)) {
          console.log(`✅ Industry match: ${job.title}`);
          return true;
        }
        
        return false;
      });
      console.log('✅ Jobs after search filter:', jobs.length);
    }

    // Location filter
    if (location && location.trim()) {
      const locationTerm = location.toLowerCase().trim();
      jobs = jobs.filter(job => 
        job.location && job.location.toLowerCase().includes(locationTerm)
      );
      console.log('📍 Jobs after location filter:', jobs.length);
    }

    // Job type filter
    if (jobType && jobType !== 'all') {
      jobs = jobs.filter(job => job.jobType === jobType);
      console.log('💼 Jobs after job type filter:', jobs.length);
    }

    // Experience filter
    if (experience && experience !== 'all') {
      jobs = jobs.filter(job => job.experienceLevel === experience);
      console.log('🎯 Jobs after experience filter:', jobs.length);
    }

    // Remote filter
    if (remote === 'true') {
      jobs = jobs.filter(job => job.remote === true);
      console.log('🏠 Jobs after remote filter:', jobs.length);
    }

    // Company filter
    if (company && company.trim()) {
      jobs = jobs.filter(job => job.company === company);
      console.log('🏢 Jobs after company filter:', jobs.length);
    }

    // Sort
    jobs.sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      if (sortOrder === 'desc') {
        return new Date(bValue) - new Date(aValue);
      }
      return new Date(aValue) - new Date(bValue);
    });

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedJobs = jobs.slice(startIndex, endIndex);

    const total = jobs.length;
    console.log('📈 Final results:', total, 'jobs');

    res.json({
      success: true,
      data: paginatedJobs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalJobs: total,
        hasNextPage: endIndex < total,
        hasPrevPage: page > 1
      },
      searchInfo: {
        searchTerm: searchTerm || null,
        filtersApplied: {
          location: location || null,
          jobType: jobType || null,
          experience: experience || null,
          remote: remote || null,
          company: company || null
        }
      }
    });
  } catch (error) {
    console.error('❌ Error in job search:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get Job by ID
const getJobById = async (req, res) => {
  try {
    const job = await JobDB.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Increment views
    job.views = (job.views || 0) + 1;
    await JobDB.update(req.params.id, job);

    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Update Job
const updateJob = async (req, res) => {
  try {
    const job = await JobDB.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user is the employer or admin
    if (job.employer !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this job'
      });
    }

    const updatedJob = await JobDB.update(req.params.id, {
      ...req.body,
      updatedAt: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Job updated successfully',
      data: updatedJob
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Delete Job
const deleteJob = async (req, res) => {
  try {
    console.log('=== DELETE JOB START ===');
    const jobId = req.params.id;
    const userId = req.user.id;
    
    console.log('Delete request - Job ID:', jobId, 'User ID:', userId);
    
    // Get the job to check authorization
    const job = await JobDB.findById(jobId);
    
    if (!job) {
      console.log('Job not found in database');
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    console.log('Job to delete:', job);
    
    // Check if user owns the job
    console.log('Checking authorization:');
    console.log('Job employer ID:', job.employer, 'Type:', typeof job.employer);
    console.log('User ID:', userId, 'Type:', typeof userId);
    console.log('User role:', req.user.role);
    
    if (job.employer !== userId && req.user.role !== 'admin') {
      console.log('Not authorized - Job employer:', job.employer, 'User ID:', userId);
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job'
      });
    }
    
    // Delete the job using the database function
    await JobDB.delete(jobId);
    
    console.log('Job deleted successfully');
    
    console.log('=== DELETE JOB SUCCESS ===');
    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
    
  } catch (error) {
    console.error('=== DELETE JOB ERROR ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Failed to delete job'
    });
  }
};

// Apply for Job
const applyForJob = async (req, res) => {
  try {
    const { coverLetter, expectedSalary, availability } = req.body;
    const job = await JobDB.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if job is active and accepting applications (default to active if status not specified)
    if (job.status && job.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This job is not accepting applications'
      });
    }

    // Check if user has already applied
    if (job.applications && job.applications.some(app => app.applicant === req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    // Get applicant's profile information
    const { UserDB } = await import('../database.js');
    const applicant = await UserDB.findById(req.user.id);

    const applicationData = {
      id: Date.now().toString(),
      applicant: req.user.id,
      // Include comprehensive profile information
      applicantProfile: {
        fullName: applicant.fullName,
        email: applicant.email,
        phone: applicant.phone,
        location: applicant.profile?.location || '',
        bio: applicant.profile?.bio || '',
        skills: applicant.profile?.skills || [],
        experience: applicant.profile?.experience || '',
        education: applicant.profile?.education || '',
        linkedin: applicant.profile?.linkedin || '',
        github: applicant.profile?.github || '',
        // Include CV builder data if available
        jobExperience: applicant.jobExperience || [],
        educationHistory: applicant.education || [],
        projects: applicant.projects || [],
        certifications: applicant.certifications || [],
        achievements: applicant.achievements || [],
        hobbies: applicant.hobbies || []
      },
      coverLetter: coverLetter || '',
      expectedSalary: expectedSalary || '',
      availability: availability || 'immediate',
      status: 'pending',
      appliedAt: new Date().toISOString()
    };

    // Handle uploaded resume file
    if (req.file) {
      applicationData.resume = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size
      };
    }

    await JobDB.addApplication(req.params.id, applicationData);

    // Create activity record for job application
    try {
      console.log(`📝 Creating activity record for job application`);
      
      ActivityDB.createJobApplicationActivity(
        req.user.id,
        req.params.id,
        job.title,
        job.company,
        applicationData.id
      );
      
      console.log('✅ Job application activity record created successfully');
    } catch (activityError) {
      console.error('❌ Error creating job application activity record:', activityError);
      // Don't fail the request if activity creation fails
    }

    res.json({
      success: true,
      message: 'Application submitted successfully'
    });
  } catch (error) {
    console.error('Error applying for job:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get Jobs by Employer
const getEmployerJobs = async (req, res) => {
  try {
    const allJobs = await JobDB.findAll();
    const jobs = allJobs.filter(job => job.employer === req.user.id);
    
    // Sort by creation date (newest first)
    jobs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      data: jobs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Update Application Status
const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId, status } = req.body;
    const job = await JobDB.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user is the employer
    if (job.employer !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update application status'
      });
    }

    // Find and update the application
    const applicationIndex = job.applications.findIndex(app => app.id === applicationId);
    if (applicationIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    const application = job.applications[applicationIndex];
    const oldStatus = application.status;
    
    // Update application status
    job.applications[applicationIndex].status = status;
    job.applications[applicationIndex].updatedAt = new Date().toISOString();
    
    await JobDB.update(req.params.id, job);

    // Create activity record for status change
    try {
      if (oldStatus !== status && application.applicantProfile?.id) {
        console.log(`📝 Creating activity record for status change: ${oldStatus} → ${status}`);
        
        ActivityDB.createApplicationStatusActivity(
          application.applicantProfile.id,
          job.id,
          job.title,
          job.company,
          oldStatus,
          status,
          application.id
        );
        
        console.log('✅ Activity record created successfully');
      }
    } catch (activityError) {
      console.error('❌ Error creating activity record:', activityError);
      // Don't fail the request if activity creation fails
    }

    // Send email notification to applicant
    try {
      console.log('\n=== 🔍 STATUS UPDATE DEBUG ===');
      console.log('Job Title:', job.title);
      console.log('Job Company:', job.company);
      console.log('Application ID:', applicationId);
      console.log('Old Status:', oldStatus);
      console.log('New Status:', status);
      console.log('Status Changed:', oldStatus !== status ? '✅ YES' : '❌ NO');
      
      const applicantEmail = application.applicantProfile?.email;
      const applicantName = application.applicantProfile?.fullName;
      
      console.log('\n=== 👤 APPLICANT INFO ===');
      console.log('Applicant Email:', applicantEmail || '❌ MISSING');
      console.log('Applicant Name:', applicantName || '❌ MISSING');
      console.log('Has Profile Data:', application.applicantProfile ? '✅ YES' : '❌ NO');
      
      if (applicantEmail && applicantName && oldStatus !== status) {
        console.log('\n=== 📧 EMAIL SENDING ===');
        console.log(`🎯 SENDING EMAIL TO: ${applicantEmail}`);
        console.log(`👤 Applicant Name: ${applicantName}`);
        console.log(`💼 Job: ${job.title} at ${job.company}`);
        console.log(`📊 Status Change: ${oldStatus} → ${status}`);
        
        const emailResult = await sendApplicationStatusEmail(
          applicantEmail,
          applicantName,
          job.title,
          job.company,
          status,
          job.id
        );
        
        if (emailResult.success) {
          console.log('✅ EMAIL SENT SUCCESSFULLY!');
          console.log(`📧 Email delivered to: ${applicantEmail}`);
        } else {
          console.log('❌ EMAIL SENDING FAILED:');
          console.log('   Error:', emailResult.message);
        }
      } else {
        console.log('\n=== ❌ EMAIL NOT SENT ===');
        if (!applicantEmail) {
          console.log('❌ REASON: No applicant email found');
          console.log('💡 The application does not have email data');
        }
        if (!applicantName) {
          console.log('❌ REASON: No applicant name found');
          console.log('💡 The application does not have name data');
        }
        if (oldStatus === status) {
          console.log('❌ REASON: Status did not change');
          console.log('💡 The new status is the same as the old status');
        }
      }
      console.log('=== END DEBUG ===\n');
    } catch (emailError) {
      console.error('❌ ERROR IN EMAIL SYSTEM:', emailError);
      console.error('Stack trace:', emailError.stack);
    }

    res.json({
      success: true,
      message: 'Application status updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Send job recommendations email to user
const sendRecommendationsEmail = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 10 } = req.query;

    // Get user data
    const allUsers = UserDB.getAll();
    const user = allUsers.find(u => u.id === userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get recommended jobs for the user
    const allJobs = await JobDB.findAll();
    const activeJobs = allJobs.filter(job => job.status === 'active' || !job.status);

    // Simple recommendation logic (you can enhance this)
    const userProfile = {
      skills: user.skills || user.profile?.skills || [],
      experience: user.jobExperience || user.experience || [],
      education: user.education || []
    };

    // Calculate match scores for all jobs
    const jobsWithScores = activeJobs.map(job => {
      let matchScore = 0;
      
      // Simple skill matching
      if (userProfile.skills.length > 0 && job.requirements) {
        const jobRequirements = typeof job.requirements === 'string' 
          ? job.requirements.split(',').map(r => r.trim().toLowerCase())
          : job.requirements || [];
        
        const userSkills = userProfile.skills.map(s => s.toLowerCase());
        const matches = jobRequirements.filter(req => 
          userSkills.some(skill => skill.includes(req) || req.includes(skill))
        );
        
        matchScore = Math.round((matches.length / jobRequirements.length) * 100);
      }
      
      return {
        ...job,
        matchScore: Math.max(matchScore, 10) // Minimum 10% match
      };
    });

    // Get top recommendations
    const recommendations = jobsWithScores
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, parseInt(limit));

    // Send email
    const emailResult = await sendJobRecommendationEmail(
      user.email,
      user.fullName,
      recommendations
    );

    if (emailResult.success) {
      res.json({
        success: true,
        message: 'Job recommendations email sent successfully',
        data: {
          emailSent: true,
          recommendationsCount: recommendations.length
        }
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to send recommendations email',
        error: emailResult.message
      });
    }
  } catch (error) {
    console.error('Error sending recommendations email:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

export default {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  applyForJob,
  getEmployerJobs,
  updateApplicationStatus,
  sendRecommendationsEmail
}; 