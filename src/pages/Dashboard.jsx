import React, { useState, useEffect, useCallback } from 'react';
import './Dashboard.css';
import JobPostingForm from '../components/JobPostingForm';
import JobEditForm from '../components/JobEditForm';
import JobActions from '../components/JobActions';
import { getEmployerStats, getEmployerActivity, getEmployerJobs, getEmployerApplications } from '../services/employerService';
import { getAllJobs, getUserApplications, searchJobs } from '../services/jobSeekerService';
import { getRecommendedJobs } from '../services/recommendationService';
import JobCard from '../components/JobCard';
import CompanyManagement from '../components/CompanyManagement';
import Profile from '../components/Profile';
import RecommendedJobCard from '../components/RecommendedJobCard';
import JobSeekerDashboard from '../components/JobSeekerDashboard';
import ApplicationDetailModal from '../components/ApplicationDetailModal';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Employer dashboard state
  const [employerStats, setEmployerStats] = useState(null);
  const [employerActivity, setEmployerActivity] = useState([]);
  const [employerJobs, setEmployerJobs] = useState([]);
  const [employerApplications, setEmployerApplications] = useState([]);
  const [employerLoading, setEmployerLoading] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editingJob, setEditingJob] = useState(null);
  const [jobStatusFilter, setJobStatusFilter] = useState('all');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [selectedJobForApplication, setSelectedJobForApplication] = useState(null);

  // Job seeker dashboard state
  const [allJobs, setAllJobs] = useState([]);
  const [userApplications, setUserApplications] = useState([]);
  const [jobSeekerLoading, setJobSeekerLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [jobTypeFilter, setJobTypeFilter] = useState('all');
  const [experienceLevelFilter, setExperienceLevelFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  
  // Memoized setter functions to prevent unnecessary re-renders
  const memoizedSetSearchTerm = useCallback((value) => {
    setSearchTerm(value);
  }, []);
  
  const memoizedSetLocationFilter = useCallback((value) => {
    setLocationFilter(value);
  }, []);
  
  const memoizedSetJobTypeFilter = useCallback((value) => {
    setJobTypeFilter(value);
  }, []);
  
  const memoizedSetExperienceLevelFilter = useCallback((value) => {
    setExperienceLevelFilter(value);
  }, []);
  
  const memoizedSetIndustryFilter = useCallback((value) => {
    setIndustryFilter(value);
  }, []);
  
  // Recommendation state
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);

  // Fetch employer dashboard data - memoized to prevent re-renders
  const fetchEmployerData = useCallback(async (isManualRefresh = false) => {
    // Get current user from localStorage to ensure we have the latest data
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (currentUser?.role !== 'employer') return;
    
    setEmployerLoading(true);
    setRefreshMessage(''); // Clear any previous messages
    
    try {
      // Fetch all employer data in parallel
      const [statsResponse, activityResponse, jobsResponse, applicationsResponse] = await Promise.all([
        getEmployerStats(),
        getEmployerActivity(),
        getEmployerJobs(),
        getEmployerApplications()
      ]);

      if (statsResponse.success) {
        setEmployerStats(statsResponse.data);
      }
      
      if (activityResponse) {
        setEmployerActivity(activityResponse);
      }
      
      if (jobsResponse.success) {
        setEmployerJobs(jobsResponse.data);
      }
      
      if (applicationsResponse.success) {
        setEmployerApplications(applicationsResponse.data);
      }
      
      // Show success message for manual refresh
      if (isManualRefresh) {
        setRefreshMessage('Data refreshed successfully!');
        setTimeout(() => setRefreshMessage(''), 3000); // Clear message after 3 seconds
      }
    } catch (error) {
      console.error('Error fetching employer data:', error);
      if (isManualRefresh) {
        setRefreshMessage('Failed to refresh data. Please try again.');
        setTimeout(() => setRefreshMessage(''), 3000);
      }
    } finally {
      setEmployerLoading(false);
    }
  }, []);

  // Fetch job seeker dashboard data - memoized to prevent re-renders
  const fetchJobSeekerData = useCallback(async (isManualRefresh = false) => {
    console.log('🔍 fetchJobSeekerData called, isManualRefresh:', isManualRefresh);
    setJobSeekerLoading(true);
    
    try {
      console.log('📞 Fetching jobs and applications...');
      // Fetch all jobs and user applications in parallel
      const [jobsResponse, applicationsResponse] = await Promise.all([
        getAllJobs(),
        getUserApplications()
      ]);

      console.log('📊 Jobs response:', jobsResponse);
      console.log('📊 Applications response:', applicationsResponse);

      if (jobsResponse.success) {
        console.log('✅ Setting jobs:', jobsResponse.data?.length || 0, 'jobs');
        setAllJobs(jobsResponse.data);
      } else {
        console.log('❌ Jobs response not successful:', jobsResponse);
      }
      
      if (applicationsResponse.success) {
        console.log('✅ Setting applications:', applicationsResponse.data?.length || 0, 'applications');
        setUserApplications(applicationsResponse.data);
      } else {
        console.log('❌ Applications response not successful:', applicationsResponse);
      }
      
      // Show success message for manual refresh
      if (isManualRefresh) {
        setSuccessMessage('Data refreshed successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (error) {
      console.error('❌ Error fetching job seeker data:', error);
      if (isManualRefresh) {
        setSuccessMessage('Failed to refresh data. Please try again.');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } finally {
      setJobSeekerLoading(false);
    }
  }, []);

  // Fetch recommended jobs - memoized to prevent re-renders
  const fetchRecommendedJobs = useCallback(async (isManualRefresh = false) => {
    setRecommendationsLoading(true);
    
    try {
      const response = await getRecommendedJobs(20, 0); // Get top 20 jobs with minimum 0% match to show all
      
      if (response.success) {
        setRecommendedJobs(response.data.jobs || []); // Set just the jobs array
        console.log('Dashboard recommendations:', response.data);
      }
      
      // Show success message for manual refresh
      if (isManualRefresh) {
        setSuccessMessage('Recommendations refreshed successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error fetching recommended jobs:', error);
      if (isManualRefresh) {
        setSuccessMessage('Failed to refresh recommendations. Please try again.');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } finally {
      setRecommendationsLoading(false);
    }
  }, []);

  useEffect(() => {
    const initializeDashboard = async () => {
      // Check if user is logged in
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      if (!token || !userData) {
        console.log('❌ No user logged in, redirecting to login');
        window.location.href = '/login';
        return;
      }
      
      try {
        const parsedUser = JSON.parse(userData);
        console.log('✅ User logged in:', parsedUser.role, parsedUser.fullName);
        setUser(parsedUser);
        
        // Fetch data based on user role (only once on initial load)
        if (parsedUser?.role === 'employer') {
          console.log('📊 Fetching employer data...');
          await fetchEmployerData(false); // false = not a manual refresh
        } else if (parsedUser?.role === 'job_seeker') {
          console.log('📊 Fetching job seeker data...');
          await fetchJobSeekerData(false); // false = not a manual refresh
          await fetchRecommendedJobs(false); // false = not a manual refresh
        } else {
          console.log('❌ Unknown user role:', parsedUser.role);
          window.location.href = '/login';
          return;
        }
      } catch (error) {
        console.error('❌ Error parsing user data:', error);
        window.location.href = '/login';
        return;
      }
      
      setLoading(false);
    };

    initializeDashboard();
  }, []); // Empty dependency array - only run once on mount

  // Search jobs with filters
  const searchJobsWithFilters = useCallback(async () => {
    setJobSeekerLoading(true);
    
    try {
      console.log('🔍 Searching jobs with filters:', {
        searchTerm,
        locationFilter,
        jobTypeFilter,
        experienceLevelFilter
      });

      const filters = {};
      if (searchTerm && searchTerm.trim()) filters.keyword = searchTerm.trim();
      if (locationFilter && locationFilter !== 'all') filters.location = locationFilter;
      if (jobTypeFilter && jobTypeFilter !== 'all') filters.jobType = jobTypeFilter;
      if (experienceLevelFilter && experienceLevelFilter !== 'all') filters.experienceLevel = experienceLevelFilter;
      
      console.log('📋 Applied filters:', filters);
      
      const response = await searchJobs(filters);
      
      if (response.success) {
        console.log('✅ Search results:', response.data?.length || 0, 'jobs found');
        setAllJobs(response.data || []);
      } else {
        console.log('❌ Search failed:', response.message);
        setAllJobs([]);
      }
    } catch (error) {
      console.error('❌ Error searching jobs:', error);
      setAllJobs([]);
    } finally {
      setJobSeekerLoading(false);
    }
  }, [searchTerm, locationFilter, jobTypeFilter, experienceLevelFilter]);

  // Search only when user explicitly triggers it (button click or Enter key)
  // Removed automatic search on filter change to prevent input focus loss

  // Handle job posted successfully
  const handleJobPosted = useCallback(async () => {
    // Refresh employer data to show new job
    await fetchEmployerData(true);
    
    // Switch to my-jobs tab to show the new job
    setActiveTab('my-jobs');
    
    setSuccessMessage('Job posted successfully!');
    setTimeout(() => setSuccessMessage(''), 5000);
  }, [fetchEmployerData]);

  // Handle job updated successfully
  const handleJobUpdated = useCallback(async () => {
    // Refresh employer data to show updated job
    await fetchEmployerData(true);
    
    // Close edit form
    setEditingJob(null);
    
    setSuccessMessage('Job updated successfully!');
    setTimeout(() => setSuccessMessage(''), 5000);
  }, [fetchEmployerData]);

  // Handle viewing application details
  const handleViewApplication = useCallback((application, job) => {
    setSelectedApplication(application);
    setSelectedJobForApplication(job);
  }, []);

  // Handle application status update
  const handleApplicationStatusUpdate = useCallback(async (applicationId, newStatus) => {
    console.log('🔍 Dashboard: handleApplicationStatusUpdate called!');
    console.log('Application ID:', applicationId);
    console.log('New Status:', newStatus);
    console.log('Selected Job:', selectedJobForApplication);
    
    try {
      // Map frontend status to backend status
      const statusMapping = {
        'interview': 'interview_scheduled',
        'shortlisted': 'shortlisted',
        'rejected': 'rejected',
        'hired': 'hired',
        'pending': 'pending',
        'under_review': 'under_review'
      };
      
      const backendStatus = statusMapping[newStatus] || newStatus;
      console.log('Backend Status:', backendStatus);
      
      const url = `http://localhost:5001/api/v1/jobs/${selectedJobForApplication.id}/application-status`;
      console.log('API URL:', url);
      
      const requestBody = {
        applicationId,
        status: backendStatus
      };
      console.log('Request Body:', requestBody);
      
      const token = localStorage.getItem('token');
      console.log('Token available:', !!token);
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      console.log('Response status:', response.status);
      
      // Handle different response statuses gracefully
      if (response.status === 401) {
        console.log('❌ Unauthorized - user not logged in or token expired');
        setSuccessMessage('Please log in again to update application status.');
        setTimeout(() => setSuccessMessage(''), 5000);
        return;
      }
      
      if (response.status === 403) {
        console.log('❌ Forbidden - user does not have permission');
        setSuccessMessage('You do not have permission to update this application.');
        setTimeout(() => setSuccessMessage(''), 5000);
        return;
      }
      
      if (response.status === 404) {
        console.log('❌ Not found - job or application not found');
        setSuccessMessage('Job or application not found.');
        setTimeout(() => setSuccessMessage(''), 5000);
        return;
      }
      
      const data = await response.json();
      console.log('Response data:', data);
      
      if (data.success) {
        console.log('✅ Status update successful!');
        // Refresh employer data to show updated status
        fetchEmployerData(true);
        setSuccessMessage('Application status updated successfully! Email notification sent to candidate.');
        setTimeout(() => setSuccessMessage(''), 5000);
      } else {
        console.log('❌ Status update failed:', data.message);
        setSuccessMessage(data.message || 'Failed to update status. Please try again.');
        setTimeout(() => setSuccessMessage(''), 5000);
      }
    } catch (error) {
      console.error('❌ Error updating application status:', error);
      // Handle network errors gracefully
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        setSuccessMessage('Network error. Please check your connection and try again.');
      } else {
        setSuccessMessage('An error occurred while updating the status. Please try again.');
      }
      setTimeout(() => setSuccessMessage(''), 5000);
    }
  }, [selectedJobForApplication, fetchEmployerData]);

  // Handle profile updated successfully
  const handleProfileUpdated = useCallback((updatedProfile) => {
    // Update the user state with new profile data
    const updatedUser = {
      ...user,
      ...updatedProfile.personalInfo,
      education: updatedProfile.education,
      skills: updatedProfile.skills,
      experience: updatedProfile.experience,
      achievements: updatedProfile.achievements,
      hobbies: updatedProfile.hobbies
    };
    
    // Update localStorage with new user data
    localStorage.setItem('user', JSON.stringify(updatedUser));
    
    // Update the user state
    setUser(updatedUser);
    
    setSuccessMessage('Profile updated successfully!');
    setTimeout(() => setSuccessMessage(''), 5000);
  }, [user]);

  // Handle job deleted successfully
  const handleJobDeleted = useCallback(async () => {
    // Refresh employer data to show updated job list
    await fetchEmployerData(true);
    
    setSuccessMessage('Job deleted successfully!');
    setTimeout(() => setSuccessMessage(''), 5000);
  }, [fetchEmployerData]);

  // Handle job application submitted successfully
  const handleApplicationSubmitted = useCallback(async () => {
    // Refresh job seeker data to show updated applications
    await fetchJobSeekerData(true);
    
    setSuccessMessage('Application submitted successfully!');
    setTimeout(() => setSuccessMessage(''), 5000);
  }, [fetchJobSeekerData]);

  // Logout function (currently unused)
  // const handleLogout = () => {
  //   localStorage.removeItem('token');
  //   localStorage.removeItem('user');
  //   sessionStorage.removeItem('user');
  //   window.location.href = '/';
  // };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Job Seeker Dashboard Component - memoized to prevent re-renders
  const JobSeekerDashboardComponent = React.memo(({ 
    activeTab, 
    setActiveTab, 
    user, 
    allJobs, 
    userApplications, 
    jobSeekerLoading, 
    searchTerm, 
    setSearchTerm, 
    locationFilter, 
    setLocationFilter, 
    jobTypeFilter, 
    setJobTypeFilter, 
    experienceLevelFilter, 
    setExperienceLevelFilter, 
    industryFilter, 
    setIndustryFilter, 
    successMessage, 
    recommendedJobs, 
    recommendationsLoading, 
    searchJobsWithFilters, 
    fetchJobSeekerData, 
    fetchRecommendedJobs, 
    handleApplicationSubmitted 
  }) => (
    <JobSeekerDashboard
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      user={user}
      allJobs={allJobs}
      userApplications={userApplications}
      jobSeekerLoading={jobSeekerLoading}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      locationFilter={locationFilter}
      setLocationFilter={setLocationFilter}
      jobTypeFilter={jobTypeFilter}
      setJobTypeFilter={setJobTypeFilter}
      experienceLevelFilter={experienceLevelFilter}
      setExperienceLevelFilter={setExperienceLevelFilter}
      industryFilter={industryFilter}
      setIndustryFilter={setIndustryFilter}
      successMessage={successMessage}
      recommendedJobs={recommendedJobs}
      recommendationsLoading={recommendationsLoading}
      searchJobsWithFilters={searchJobsWithFilters}
      fetchJobSeekerData={fetchJobSeekerData}
      fetchRecommendedJobs={fetchRecommendedJobs}
      handleApplicationSubmitted={handleApplicationSubmitted}
    />
  ));

  // Employer Dashboard
  const EmployerDashboard = () => (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
              <span className="px-3 py-1 bg-purple-100 text-purple-800 text-sm font-medium rounded-full">
                Employer
              </span>
            </div>
            <div className="flex items-center space-x-3">
              {refreshMessage && (
                <span className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded-md">
                  {refreshMessage}
                </span>
              )}
              {successMessage && (
                <span className={`text-sm px-3 py-1 rounded-md ${
                  successMessage.includes('successfully') 
                    ? 'text-green-600 bg-green-50' 
                    : 'text-red-600 bg-red-50'
                }`}>
                  {successMessage}
                </span>
              )}
              <button
                onClick={() => fetchEmployerData(true)}
                disabled={employerLoading}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <span className={employerLoading ? 'animate-spin' : ''}>🔄</span>
                <span>{employerLoading ? 'Refreshing...' : 'Refresh Data'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', name: 'Overview', icon: '📊' },
              { id: 'post-job', name: 'Post a Job', icon: '➕' },
              { id: 'my-jobs', name: 'My Jobs', icon: '📋' },
              { id: 'applications', name: 'Applications', icon: '👥' },
              { id: 'companies', name: 'Companies', icon: '🏢' },
              { id: 'settings', name: 'Settings', icon: '⚙️' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {employerLoading ? (
                // Loading skeleton
                Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                      <div className="ml-4 flex-1">
                        <div className="h-4 bg-gray-200 rounded w-20 mb-2 animate-pulse"></div>
                        <div className="h-8 bg-gray-200 rounded w-12 mb-2 animate-pulse"></div>
                        <div className="h-3 bg-gray-200 rounded w-24 animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                ))
              ) : employerStats ? (
                [
                  { 
                    title: 'Active Jobs', 
                    value: employerStats.activeJobs.value, 
                    change: employerStats.activeJobs.change, 
                    icon: '📋', 
                    color: 'bg-purple-500' 
                  },
                  { 
                    title: 'Total Applications', 
                    value: employerStats.totalApplications.value, 
                    change: employerStats.totalApplications.change, 
                    icon: '👥', 
                    color: 'bg-blue-500' 
                  },
                  { 
                    title: 'Interviews Scheduled', 
                    value: employerStats.interviewsScheduled.value, 
                    change: employerStats.interviewsScheduled.change, 
                    icon: '🤝', 
                    color: 'bg-green-500' 
                  },
                  { 
                    title: 'Hires This Month', 
                    value: employerStats.hiresThisMonth.value, 
                    change: employerStats.hiresThisMonth.change, 
                    icon: '✅', 
                    color: 'bg-orange-500' 
                  }
                ].map((stat) => (
                  <div key={stat.title} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center">
                      <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                        <span className="text-white text-lg">{stat.icon}</span>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                        <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                        <p className={`text-sm ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                          {stat.change} from last month
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                // Fallback when no data
                [
                  { title: 'Active Jobs', value: '0', change: '0', icon: '📋', color: 'bg-purple-500' },
                  { title: 'Total Applications', value: '0', change: '0', icon: '👥', color: 'bg-blue-500' },
                  { title: 'Interviews Scheduled', value: '0', change: '0', icon: '🤝', color: 'bg-green-500' },
                  { title: 'Hires This Month', value: '0', change: '0', icon: '✅', color: 'bg-orange-500' }
                ].map((stat) => (
                  <div key={stat.title} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center">
                      <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                        <span className="text-white text-lg">{stat.icon}</span>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                        <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                        <p className="text-sm text-gray-500">{stat.change} from last month</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { name: 'Post New Job', icon: '➕', action: () => setActiveTab('post-job') },
                  { name: 'View Applications', icon: '👥', action: () => setActiveTab('applications') },
                  { name: 'Manage Jobs', icon: '📋', action: () => setActiveTab('my-jobs') },
                  { name: 'Add Company', icon: '🏢', action: () => window.location.href = '/add-company' }
                ].map((action) => (
                  <button
                    key={action.name}
                    onClick={action.action}
                    className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                  >
                    <span className="text-xl mr-3">{action.icon}</span>
                    <span className="font-medium text-gray-700">{action.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {employerLoading ? (
                  // Loading skeleton
                  Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="flex items-center space-x-3 py-2">
                      <div className="w-2 h-2 bg-gray-200 rounded-full animate-pulse"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-1 animate-pulse"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                      </div>
                    </div>
                  ))
                ) : employerActivity.length > 0 ? (
                  employerActivity.map((activity, index) => (
                    <div key={index} className="flex items-center space-x-3 py-2">
                      <div className={`w-2 h-2 rounded-full ${
                        activity.type === 'application' ? 'bg-blue-500' :
                        activity.type === 'interview' ? 'bg-purple-500' :
                        activity.type === 'job' ? 'bg-green-500' : 'bg-gray-500'
                      }`}></div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">{activity.action}</p>
                        <p className="text-xs text-gray-500">{activity.time}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No recent activity</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'post-job' && (
          <div className="space-y-6">
            <JobPostingForm onJobPosted={handleJobPosted} />
          </div>
        )}

        {activeTab === 'my-jobs' && (
          <div className="space-y-6">
            {editingJob ? (
              <JobEditForm 
                job={editingJob} 
                onJobUpdated={handleJobUpdated}
                onCancel={() => setEditingJob(null)}
              />
            ) : (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">My Posted Jobs</h3>
                    <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                      <span>Total: {employerJobs.length}</span>
                      <span className="text-green-600">Active: {employerJobs.filter(job => job.status === 'active').length}</span>
                      <span className="text-yellow-600">Paused: {employerJobs.filter(job => job.status === 'paused').length}</span>
                      <span className="text-red-600">Closed: {employerJobs.filter(job => job.status === 'closed').length}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-600">Filter by status:</label>
                    <select
                      value={jobStatusFilter}
                      onChange={(e) => setJobStatusFilter(e.target.value)}
                      className="px-3 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500"
                    >
                      <option value="all">All Jobs</option>
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-4">
                  {employerLoading ? (
                    // Loading skeleton
                    Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="h-5 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
                            <div className="h-4 bg-gray-200 rounded w-32 mb-2 animate-pulse"></div>
                            <div className="h-3 bg-gray-200 rounded w-40 animate-pulse"></div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="h-6 bg-gray-200 rounded w-16 animate-pulse"></div>
                            <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : employerJobs.length > 0 ? (
                    employerJobs
                      .filter(job => jobStatusFilter === 'all' || job.status === jobStatusFilter)
                      .map((job, index) => {
                      const getStatusColor = (status) => {
                        switch (status) {
                          case 'active': return 'bg-green-100 text-green-800';
                          case 'paused': return 'bg-yellow-100 text-yellow-800';
                          case 'closed': return 'bg-red-100 text-red-800';
                          default: return 'bg-gray-100 text-gray-800';
                        }
                      };

                      const getTimeAgo = (date) => {
                        const now = new Date();
                        const jobDate = new Date(date);
                        const diffTime = Math.abs(now - jobDate);
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        
                        if (diffDays === 1) return '1 day ago';
                        if (diffDays < 7) return `${diffDays} days ago`;
                        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
                        return `${Math.floor(diffDays / 30)} months ago`;
                      };

                      return (
                        <div key={job.id || index} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium text-gray-900">{job.title}</h4>
                              <p className="text-gray-600">{job.company}</p>
                              <p className="text-sm text-gray-500">
                                Posted {getTimeAgo(job.createdAt)} • {job.applications?.length || 0} applications
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(job.status)}`}>
                                {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                              </span>
                              <JobActions
                                job={job}
                                onJobDeleted={handleJobDeleted}
                                onJobUpdated={handleJobUpdated}
                                onEditClick={() => setEditingJob(job)}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-gray-500 text-center py-4">
                      {jobStatusFilter === 'all' 
                        ? 'No jobs posted yet. Start by posting your first job!'
                        : `No ${jobStatusFilter} jobs found.`
                      }
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'applications' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Job Applications</h3>
                {employerApplications.length > 0 && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    {employerApplications.length} application{employerApplications.length !== 1 ? 's' : ''} received
                  </span>
                )}
              </div>
              <div className="space-y-4">
                {employerLoading ? (
                  // Loading skeleton
                  Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="h-5 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
                          <div className="h-4 bg-gray-200 rounded w-32 mb-2 animate-pulse"></div>
                          <div className="h-3 bg-gray-200 rounded w-24 animate-pulse"></div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="h-6 bg-gray-200 rounded w-20 animate-pulse"></div>
                          <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : employerApplications.length > 0 ? (
                  employerApplications.map((application, index) => {
                    const getStatusColor = (status) => {
                      switch (status) {
                        case 'pending': return 'bg-yellow-100 text-yellow-800';
                        case 'under_review': return 'bg-blue-100 text-blue-800';
                        case 'shortlisted': return 'bg-green-100 text-green-800';
                        case 'interview_scheduled': return 'bg-purple-100 text-purple-800';
                        case 'hired': return 'bg-emerald-100 text-emerald-800';
                        case 'rejected': return 'bg-red-100 text-red-800';
                        default: return 'bg-gray-100 text-gray-800';
                      }
                    };

                    const getTimeAgo = (date) => {
                      const now = new Date();
                      const appDate = new Date(date);
                      const diffTime = Math.abs(now - appDate);
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      
                      if (diffDays === 1) return '1 day ago';
                      if (diffDays < 7) return `${diffDays} days ago`;
                      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
                      return `${Math.floor(diffDays / 30)} months ago`;
                    };

                    // Find the job for this application
                    const job = employerJobs.find(j => j.id === application.jobId);

                    return (
                      <div key={application.id || index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors duration-200">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h4 className="font-medium text-gray-900">{application.jobTitle}</h4>
                              {application.status === 'pending' && (
                                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium animate-pulse">
                                  NEW
                                </span>
                              )}
                            </div>
                            <p className="text-gray-600">Applicant ID: {application.applicant}</p>
                            <p className="text-sm text-gray-500">Applied {getTimeAgo(application.appliedAt)}</p>
                            {application.expectedSalary && (
                              <p className="text-sm text-gray-600">Expected Salary: {application.expectedSalary}</p>
                            )}
                            {application.availability && (
                              <p className="text-sm text-gray-600">Availability: {application.availability.replace('_', ' ')}</p>
                            )}
                            {application.coverLetter && (
                              <div className="mt-2">
                                <p className="text-sm text-gray-600 font-medium mb-1">Cover Letter Preview:</p>
                                <p className="text-sm text-gray-600 line-clamp-2 bg-gray-50 p-2 rounded">
                                  "{application.coverLetter.substring(0, 150)}..."
                                </p>
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col items-end space-y-2 ml-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
                              {application.status.replace('_', ' ').charAt(0).toUpperCase() + application.status.replace('_', ' ').slice(1)}
                            </span>
                            <button 
                              onClick={() => handleViewApplication(application, job)}
                              className="px-4 py-2 text-sm text-white bg-purple-600 hover:bg-purple-700 rounded-md transition-colors duration-200 font-medium shadow-sm"
                            >
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-500 text-center py-4">No applications received yet. Applications will appear here when job seekers apply to your positions.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'companies' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">My Companies</h3>
                <button
                  onClick={() => window.location.href = '/add-company'}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200 font-medium"
                >
                  Add New Company
                </button>
              </div>
              <CompanyManagement onCompanyUpdated={() => {
                // Refresh employer data when company is updated
                if (user?.role === 'employer') {
                  fetchEmployerData(true);
                }
              }} />
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Preferences</h3>
              <div className="space-y-4">
                {[
                  'New job applications',
                  'Application status updates',
                  'Interview confirmations',
                  'Job posting reminders',
                  'Weekly hiring insights'
                ].map((preference) => (
                  <div key={preference} className="flex items-center justify-between">
                    <span className="text-gray-700">{preference}</span>
                    <input
                      type="checkbox"
                      defaultChecked
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Account Actions</h3>
              <div className="space-y-4">
                <button className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors duration-200">
                  Delete Account
                </button>
                <button className="w-full text-left px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-md transition-colors duration-200">
                  Export Data
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Application Detail Modal */}
        {selectedApplication && selectedJobForApplication && (
          <ApplicationDetailModal
            application={selectedApplication}
            job={selectedJobForApplication}
            onClose={() => {
              setSelectedApplication(null);
              setSelectedJobForApplication(null);
            }}
            onStatusUpdate={handleApplicationStatusUpdate}
          />
        )}
      </div>
    </div>
  );

  // Render appropriate dashboard based on user role
  return (
    <>
      {user?.role === 'employer' ? <EmployerDashboard /> : (
        <JobSeekerDashboardComponent
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          user={user}
          allJobs={allJobs}
          userApplications={userApplications}
          jobSeekerLoading={jobSeekerLoading}
          searchTerm={searchTerm}
          setSearchTerm={memoizedSetSearchTerm}
          locationFilter={locationFilter}
          setLocationFilter={memoizedSetLocationFilter}
          jobTypeFilter={jobTypeFilter}
          setJobTypeFilter={memoizedSetJobTypeFilter}
          experienceLevelFilter={experienceLevelFilter}
          setExperienceLevelFilter={memoizedSetExperienceLevelFilter}
          industryFilter={industryFilter}
          setIndustryFilter={memoizedSetIndustryFilter}
          successMessage={successMessage}
          recommendedJobs={recommendedJobs}
          recommendationsLoading={recommendationsLoading}
          searchJobsWithFilters={searchJobsWithFilters}
          fetchJobSeekerData={fetchJobSeekerData}
          fetchRecommendedJobs={fetchRecommendedJobs}
          handleApplicationSubmitted={handleApplicationSubmitted}
        />
      )}
    </>
  );
};

export default Dashboard; 