import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllJobs, searchJobs } from '../services/jobSeekerService';

const FindAJob = () => {
  const [selectedJob, setSelectedJob] = useState(null);
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  // Fetch all jobs on component mount
  useEffect(() => {
    if (user) {
      fetchJobs();
    }
  }, [user]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await getAllJobs();
      if (response.success) {
        setJobs(response.data || []);
        if (response.data && response.data.length > 0) {
          setSelectedJob(response.data[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (searchTerm.trim()) filters.keyword = searchTerm.trim();
      if (locationFilter) filters.location = locationFilter;
      if (jobTypeFilter) filters.jobType = jobTypeFilter;

      const response = await searchJobs(filters);
      if (response.success) {
        setJobs(response.data || []);
        if (response.data && response.data.length > 0) {
          setSelectedJob(response.data[0]);
        }
      }
    } catch (error) {
      console.error('Error searching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setLocationFilter('');
    setJobTypeFilter('');
    fetchJobs();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {!user ? (
        <div className="max-w-md w-full">
          <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
            <div className="mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
              <p className="text-gray-600 mb-6">Please sign in to view and apply for jobs</p>
            </div>
            <div className="space-y-4">
              <Link to="/login" className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-200 font-semibold block">
                Sign In
              </Link>
              <Link to="/signup" className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition duration-200 font-semibold block">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-6xl w-full">
          {/* Search Filters */}
          <div className="bg-white rounded-xl shadow-2xl p-6 mb-8">
            <h2 className="text-2xl font-bold text-blue-700 mb-4">Search Jobs</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Search jobs, companies, skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Locations</option>
                <option value="Remote">Remote</option>
                <option value="Lahore">Lahore</option>
                <option value="Karachi">Karachi</option>
                <option value="Islamabad">Islamabad</option>
                <option value="Kasur">Kasur</option>
              </select>
              <select
                value={jobTypeFilter}
                onChange={(e) => setJobTypeFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
              <div className="flex gap-2">
                <button
                  onClick={handleSearch}
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-200 font-semibold disabled:opacity-50"
                >
                  {loading ? 'Searching...' : 'Search'}
                </button>
                <button
                  onClick={clearFilters}
                  className="bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition duration-200 font-semibold"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Job List */}
            <div className="bg-white rounded-xl shadow-2xl p-6">
              <h2 className="text-2xl font-bold text-blue-700 mb-4">
                Available Jobs ({jobs.length})
              </h2>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-600">Loading jobs...</p>
                </div>
              ) : jobs.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">No jobs found. Try adjusting your search filters.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {jobs.map((job) => (
                    <div
                      key={job.id}
                      className={`cursor-pointer p-4 rounded-lg border transition duration-200 ${
                        selectedJob?.id === job.id 
                          ? 'bg-blue-100 border-blue-400' 
                          : 'bg-gray-50 border-gray-200 hover:bg-blue-50'
                      }`}
                      onClick={() => setSelectedJob(job)}
                    >
                      <h4 className="font-semibold text-lg text-gray-800">{job.title}</h4>
                      <p className="text-gray-600 text-sm">{job.company} — {job.location}</p>
                      <p className="text-blue-700 font-medium text-sm">{job.salary}</p>
                      <p className="text-gray-500 text-xs mt-1">{job.jobType}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Job Details */}
            {selectedJob ? (
              <div className="bg-white rounded-xl shadow-2xl p-8 flex flex-col justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedJob.title}</h2>
                  <p className="mb-1"><span className="font-semibold">Company:</span> {selectedJob.company}</p>
                  <p className="mb-1"><span className="font-semibold">Location:</span> {selectedJob.location}</p>
                  <p className="mb-1"><span className="font-semibold">Type:</span> {selectedJob.jobType}</p>
                  <p className="mb-1"><span className="font-semibold">Salary:</span> {selectedJob.salary}</p>
                  <p className="mb-1"><span className="font-semibold">Experience Level:</span> {selectedJob.experienceLevel}</p>
                  
                  <h3 className="mt-4 font-semibold text-blue-700">Description</h3>
                  <p className="text-gray-700 mb-4">{selectedJob.description}</p>
                  
                  {selectedJob.requirements && (
                    <>
                      <h3 className="font-semibold text-blue-700">Requirements</h3>
                      <p className="text-gray-700 mb-4">{selectedJob.requirements}</p>
                    </>
                  )}
                  
                  {selectedJob.requiredSkills && selectedJob.requiredSkills.length > 0 && (
                    <>
                      <h3 className="font-semibold text-blue-700">Required Skills</h3>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {selectedJob.requiredSkills.map((skill, index) => (
                          <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
                
                <div className="mt-6">
                  <Link
                    to={`/dashboard?tab=find-jobs&jobId=${selectedJob.id}`}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-200 font-semibold block text-center"
                  >
                    Apply for this Job
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-2xl p-8 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-gray-600">Select a job to view details</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FindAJob;
