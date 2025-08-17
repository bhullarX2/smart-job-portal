import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api/v1';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Create axios instance with auth header
const createAuthInstance = () => {
  const token = getAuthToken();
  return axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
};

// Get employer dashboard statistics
export const getEmployerStats = async () => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.get('/jobs/employer/jobs');
    
    if (response.data.success) {
      const jobs = response.data.data;
      
      // Calculate statistics
      const activeJobs = jobs.filter(job => job.status === 'active').length;
      const totalApplications = jobs.reduce((total, job) => total + (job.applications?.length || 0), 0);
      const interviewsScheduled = jobs.reduce((total, job) => {
        const interviewApps = job.applications?.filter(app => app.status === 'interview_scheduled') || [];
        return total + interviewApps.length;
      }, 0);
      const hiresThisMonth = jobs.reduce((total, job) => {
        const hiredApps = job.applications?.filter(app => app.status === 'hired') || [];
        const thisMonth = new Date().getMonth();
        const thisYear = new Date().getFullYear();
        const hiredThisMonth = hiredApps.filter(app => {
          const appDate = new Date(app.updatedAt || app.appliedAt);
          return appDate.getMonth() === thisMonth && appDate.getFullYear() === thisYear;
        });
        return total + hiredThisMonth.length;
      }, 0);

      // Calculate changes (simplified - you can enhance this with historical data)
      const lastMonthActiveJobs = Math.max(0, activeJobs - 2); // Mock data
      const lastMonthApplications = Math.max(0, totalApplications - 23); // Mock data
      const lastMonthInterviews = Math.max(0, interviewsScheduled - 4); // Mock data
      const lastMonthHires = Math.max(0, hiresThisMonth - 1); // Mock data

      return {
        success: true,
        data: {
          activeJobs: {
            value: activeJobs,
            change: activeJobs > lastMonthActiveJobs ? `+${activeJobs - lastMonthActiveJobs}` : `${activeJobs - lastMonthActiveJobs}`
          },
          totalApplications: {
            value: totalApplications,
            change: totalApplications > lastMonthApplications ? `+${totalApplications - lastMonthApplications}` : `${totalApplications - lastMonthApplications}`
          },
          interviewsScheduled: {
            value: interviewsScheduled,
            change: interviewsScheduled > lastMonthInterviews ? `+${interviewsScheduled - lastMonthInterviews}` : `${interviewsScheduled - lastMonthInterviews}`
          },
          hiresThisMonth: {
            value: hiresThisMonth,
            change: hiresThisMonth > lastMonthHires ? `+${hiresThisMonth - lastMonthHires}` : `${hiresThisMonth - lastMonthHires}`
          }
        }
      };
    } else {
      throw new Error('Failed to fetch employer stats');
    }
  } catch (error) {
    console.error('Error fetching employer stats:', error);
    throw error;
  }
};

// Get employer jobs with applications
export const getEmployerJobs = async () => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.get('/jobs/employer/jobs');
    
    return response.data;
  } catch (error) {
    console.error('Error fetching employer jobs:', error);
    throw error;
  }
};

// Get recent activity for employer
export const getEmployerActivity = async () => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.get('/jobs/employer/jobs');
    
    if (response.data.success) {
      const jobs = response.data.data;
      const activities = [];

      // Generate activities from jobs and applications
      jobs.forEach(job => {
        // Job creation activity
        activities.push({
          action: `Job "${job.title}" published`,
          time: new Date(job.createdAt).toLocaleString(),
          type: 'job',
          timestamp: new Date(job.createdAt)
        });

        // Application activities
        if (job.applications && job.applications.length > 0) {
          job.applications.forEach(app => {
            activities.push({
              action: `New application for ${job.title} position`,
              time: new Date(app.appliedAt).toLocaleString(),
              type: 'application',
              timestamp: new Date(app.appliedAt)
            });
          });
        }
      });

      // Sort by timestamp (newest first) and take last 10
      activities.sort((a, b) => b.timestamp - a.timestamp);
      return activities.slice(0, 10);
    } else {
      throw new Error('Failed to fetch employer activity');
    }
  } catch (error) {
    console.error('Error fetching employer activity:', error);
    throw error;
  }
};

// Get applications for employer
export const getEmployerApplications = async () => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.get('/jobs/employer/jobs');
    
    if (response.data.success) {
      const jobs = response.data.data;
      const applications = [];

      jobs.forEach(job => {
        if (job.applications && job.applications.length > 0) {
          job.applications.forEach(app => {
            applications.push({
              id: app.id,
              jobTitle: job.title,
              jobId: job.id,
              applicant: app.applicant,
              status: app.status,
              appliedAt: app.appliedAt,
              coverLetter: app.coverLetter,
              resume: app.resume
            });
          });
        }
      });

      // Sort by application date (newest first)
      applications.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
      
      return {
        success: true,
        data: applications
      };
    } else {
      throw new Error('Failed to fetch applications');
    }
  } catch (error) {
    console.error('Error fetching applications:', error);
    throw error;
  }
};

// Update application status
export const updateApplicationStatus = async (jobId, applicationId, status) => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.put(`/jobs/${jobId}/application-status`, {
      applicationId,
      status
    });
    
    return response.data;
  } catch (error) {
    console.error('Error updating application status:', error);
    throw error;
  }
};

// Create a new job
export const createJob = async (jobData) => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.post('/jobs', jobData);
    
    return response.data;
  } catch (error) {
    console.error('Error creating job:', error);
    throw error;
  }
};

// Update an existing job
export const updateJob = async (jobId, jobData) => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.put(`/jobs/${jobId}`, jobData);
    
    return response.data;
  } catch (error) {
    console.error('Error updating job:', error);
    throw error;
  }
};

// Delete a job
export const deleteJob = async (jobId) => {
  try {
    console.log('Frontend: Attempting to delete job:', jobId);
    const authInstance = createAuthInstance();
    const response = await authInstance.delete(`/jobs/${jobId}`);
    console.log('Frontend: Delete response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Frontend: Error deleting job:', error);
    console.error('Frontend: Error response:', error.response?.data);
    throw error;
  }
};

// Update job status
export const updateJobStatus = async (jobId, status) => {
  try {
    const authInstance = createAuthInstance();
    const response = await authInstance.put(`/jobs/${jobId}`, { status });
    
    return response.data;
  } catch (error) {
    console.error('Error updating job status:', error);
    throw error;
  }
}; 