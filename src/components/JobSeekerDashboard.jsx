import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import JobCard from './JobCard';
import RecommendedJobCard from './RecommendedJobCard';
import RecentActivity from './RecentActivity';

const JobSeekerDashboard = React.memo(({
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
  recommendedJobs,
  recommendationsLoading,
  searchJobsWithFilters,
  fetchRecommendedJobs,
  handleApplicationSubmitted
}) => {
  const navigate = useNavigate();
  // Memoized change handlers to prevent unnecessary re-renders
  const handleSearchTermChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, [setSearchTerm]);

  const handleSearchKeyPress = useCallback((e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      searchJobsWithFilters();
    }
  }, [searchJobsWithFilters]);

  const handleLocationFilterChange = useCallback((e) => {
    setLocationFilter(e.target.value);
  }, [setLocationFilter]);

  const handleJobTypeFilterChange = useCallback((e) => {
    setJobTypeFilter(e.target.value);
  }, [setJobTypeFilter]);

  const handleExperienceLevelFilterChange = useCallback((e) => {
    setExperienceLevelFilter(e.target.value);
  }, [setExperienceLevelFilter]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'under_review':
        return 'bg-yellow-100 text-yellow-800';
      case 'interview_scheduled':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'accepted':
        return '🎉 Application Accepted!';
      case 'rejected':
        return '❌ Application Not Selected';
      case 'under_review':
        return '⏳ Under Review';
      case 'interview_scheduled':
        return '📅 Interview Scheduled!';
      default:
        return '📤 Application Submitted';
    }
  };

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.fullName}!</h1>
              <p className="text-gray-600 mt-1">Manage your job search and applications</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full font-medium">
                Job Seeker
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: '📊' },
              { id: 'activity', label: 'Activity', icon: '📈' },
              { id: 'recommended', label: 'Recommended', icon: '🎯' },
              { id: 'find-jobs', label: 'Find Jobs', icon: '🔍' },
              { id: 'applications', label: 'Applications', icon: '📝' },
              { id: 'settings', label: 'Settings', icon: '⚙️' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <span className="text-2xl">📊</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Applications</p>
                    <p className="text-2xl font-bold text-gray-900">{userApplications?.length || 0}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <span className="text-2xl">✅</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Active Jobs</p>
                    <p className="text-2xl font-bold text-gray-900">{allJobs?.length || 0}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <span className="text-2xl">🎯</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Recommended</p>
                    <p className="text-2xl font-bold text-gray-900">{recommendedJobs?.length || 0}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <span className="text-2xl">👤</span>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Profile Complete</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {user?.skills?.length > 0 && user?.education?.length > 0 ? '✅' : '⚠️'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => setActiveTab('recommended')}
                  className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors duration-200 text-left"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">🎯</span>
                    <div>
                      <p className="font-medium text-gray-900">View Recommendations</p>
                      <p className="text-sm text-gray-600">See jobs matched to your profile</p>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('find-jobs')}
                  className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors duration-200 text-left"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">🔍</span>
                    <div>
                      <p className="font-medium text-gray-900">Search Jobs</p>
                      <p className="text-sm text-gray-600">Find jobs by keywords and filters</p>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => navigate('/profile')}
                  className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors duration-200 text-left"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">👤</span>
                    <div>
                      <p className="font-medium text-gray-900">View Profile</p>
                      <p className="text-sm text-gray-600">Manage your profile and CV</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <RecentActivity limit={5} />

            {/* Recent Applications */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Applications</h3>
              {userApplications && userApplications.length > 0 ? (
                <div className="space-y-4">
                  {userApplications.slice(0, 3).map((application) => {
                    const job = allJobs?.find(j => j.id === application.jobId);
                    return job ? (
                      <div key={application.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div>
                          <h4 className="font-medium text-gray-900">{job.title}</h4>
                          <p className="text-sm text-gray-600">{job.company}</p>
                          <p className="text-xs text-gray-500">Applied {getTimeAgo(application.appliedAt)}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                          {getStatusMessage(application.status)}
                        </span>
                      </div>
                    ) : null;
                  })}
                  {userApplications.length > 3 && (
                    <button
                      onClick={() => setActiveTab('applications')}
                      className="w-full mt-4 py-2 text-blue-600 hover:text-blue-800 font-medium"
                    >
                      View All Applications ({userApplications.length})
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <span className="text-4xl mb-4 block">📝</span>
                  <p className="text-gray-600 mb-4">No applications yet</p>
                  <button
                    onClick={() => setActiveTab('find-jobs')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200"
                  >
                    Start Applying
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Activity Feed</h2>
              <p className="text-gray-600">Track your job application updates and activities</p>
            </div>
            
            <RecentActivity limit={20} />
          </div>
        )}

        {/* Recommended Jobs Tab */}
        {activeTab === 'recommended' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Recommended Jobs</h2>
              <button
                onClick={() => fetchRecommendedJobs(true)}
                disabled={recommendationsLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50"
              >
                {recommendationsLoading ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
            
            {recommendationsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : recommendedJobs && recommendedJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendedJobs.map((job) => (
                  <RecommendedJobCard
                    key={job.id}
                    job={job}
                    onApplicationSubmitted={handleApplicationSubmitted}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">🎯</span>
                <h3 className="text-xl font-medium text-gray-900 mb-2">No recommendations yet</h3>
                <p className="text-gray-600 mb-6">
                  Add skills to your profile to get personalized job recommendations
                </p>
                <button
                  onClick={() => navigate('/profile')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200"
                >
                  Complete Profile
                </button>
              </div>
            )}
          </div>
        )}

        {/* Find Jobs Tab */}
        {activeTab === 'find-jobs' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Search Jobs</h2>
              
              {/* Search Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                  <input
                    key="search-input"
                    type="text"
                    value={searchTerm}
                    onChange={handleSearchTermChange}
                    onKeyPress={handleSearchKeyPress}
                    placeholder="Job title, company, or keywords (Press Enter to search)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <select
                    value={locationFilter}
                    onChange={handleLocationFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Locations</option>
                    <option value="Karachi">Karachi</option>
                    <option value="Lahore">Lahore</option>
                    <option value="Islamabad">Islamabad</option>
                    <option value="Rawalpindi">Rawalpindi</option>
                    <option value="Faisalabad">Faisalabad</option>
                    <option value="Multan">Multan</option>
                    <option value="Peshawar">Peshawar</option>
                    <option value="Quetta">Quetta</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
                  <select
                    value={jobTypeFilter}
                    onChange={handleJobTypeFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Types</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level</label>
                  <select
                    value={experienceLevelFilter}
                    onChange={handleExperienceLevelFilterChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Levels</option>
                    <option value="Entry/Beginner">Entry Level</option>
                    <option value="Medium">Mid Level</option>
                    <option value="Professional">Senior Level</option>
                    <option value="Expert">Expert Level</option>
                  </select>
                </div>
              </div>

              <button
                onClick={searchJobsWithFilters}
                disabled={jobSeekerLoading}
                className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50"
              >
                {jobSeekerLoading ? 'Searching...' : 'Search Jobs'}
              </button>
            </div>

            {/* Job Results */}
            {jobSeekerLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : allJobs && allJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onApplicationSubmitted={handleApplicationSubmitted}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">🔍</span>
                <h3 className="text-xl font-medium text-gray-900 mb-2">No jobs found</h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your search criteria or browse recommended jobs
                </p>
                <button
                  onClick={() => setActiveTab('recommended')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200"
                >
                  View Recommendations
                </button>
              </div>
            )}
          </div>
        )}

        {/* Applications Tab */}
        {activeTab === 'applications' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">My Applications</h2>
            
            {userApplications && userApplications.length > 0 ? (
              <div className="space-y-4">
                {userApplications.map((application) => {
                  const job = allJobs?.find(j => j.id === application.jobId);
                  return job ? (
                    <div key={application.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-medium text-gray-900 mb-2">{job.title}</h3>
                          <p className="text-gray-600 mb-2">{job.company}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                            <span>📍 {job.location}</span>
                            <span>💰 {job.salary}</span>
                            <span>💼 {job.jobType}</span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm">
                            <span>📅 Applied {getTimeAgo(application.appliedAt)}</span>
                            {application.expectedSalary && (
                              <span>💵 Expected: {application.expectedSalary}</span>
                            )}
                            {application.availability && (
                              <span>⏰ Available: {application.availability}</span>
                            )}
                          </div>
                          {application.coverLetter && (
                            <div className="mt-3 p-3 bg-gray-50 rounded-md">
                              <p className="text-sm text-gray-700 line-clamp-3">
                                "{application.coverLetter}"
                              </p>
                            </div>
                          )}
                        </div>
                        <div className="ml-6 text-right">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
                            {getStatusMessage(application.status)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : null;
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <span className="text-6xl mb-4 block">📝</span>
                <h3 className="text-xl font-medium text-gray-900 mb-2">No applications yet</h3>
                <p className="text-gray-600 mb-6">
                  Start applying to jobs to track your applications here
                </p>
                <button
                  onClick={() => setActiveTab('find-jobs')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200"
                >
                  Find Jobs
                </button>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Account Settings</h3>
                <p className="text-gray-600">Settings functionality coming soon...</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
     );
 });
 
 export default JobSeekerDashboard; 