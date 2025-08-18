import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRecommendedJobs, getJobMatchDetails } from '../services/recommendationService';

const RecommendedJobs = () => {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [matchDetails, setMatchDetails] = useState(null);
  const [showAdvancedDetails, setShowAdvancedDetails] = useState(false);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await getRecommendedJobs(20, 0); // Get up to 20 jobs with minimum 0% match to show all
      console.log('Frontend enhanced recommendations response:', response);
      setRecommendations(response.data);
    } catch (err) {
      setError('Failed to load job recommendations');
      console.error('Error fetching recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleJobClick = async (job) => {
    try {
      setSelectedJob(job);
      const response = await getJobMatchDetails(job.id);
      setMatchDetails(response.data);
    } catch (err) {
      console.error('Error fetching job match details:', err);
    }
  };

  const getMatchColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-blue-600 bg-blue-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getMatchLabel = (score) => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    if (score >= 40) return 'Fair Match';
    return 'Poor Match';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'essential': return 'text-red-600 bg-red-100';
      case 'important': return 'text-orange-600 bg-orange-100';
      case 'nice-to-have': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-red-600 mb-4">{error}</div>
        <button 
          onClick={fetchRecommendations}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Enhanced Job Recommendations
        </h1>
        <p className="text-gray-600">
          AI-powered recommendations based on your skills, experience, education, location, salary preferences, and seniority level
        </p>
      </div>

      {/* Enhanced User Profile Summary */}
      {recommendations?.userProfile && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg mb-6 border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-4 text-lg">Your Enhanced Profile Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h4 className="font-medium text-gray-900 mb-2">Skills & Experience</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Skills:</span>
                  <span className="text-sm font-medium">{recommendations.userProfile.skillsCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Experience:</span>
                  <span className="text-sm font-medium">{recommendations.userProfile.experienceCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Education:</span>
                  <span className="text-sm font-medium">{recommendations.userProfile.educationCount}</span>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h4 className="font-medium text-gray-900 mb-2">Preferences</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Location:</span>
                  <span className="text-sm font-medium">{recommendations.userProfile.hasLocation ? 'Set' : 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Salary:</span>
                  <span className="text-sm font-medium">{recommendations.userProfile.hasSalaryPreference ? 'Set' : 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Seniority:</span>
                  <span className="text-sm font-medium capitalize">{recommendations.userProfile.seniorityLevel}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h4 className="font-medium text-gray-900 mb-2">Profile Completion</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Completed:</span>
                  <span className="text-sm font-medium">{recommendations.userProfile.completedSections}/{recommendations.userProfile.totalSections}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(recommendations.userProfile.completedSections / recommendations.userProfile.totalSections) * 100}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {recommendations.userProfile.completedSections < recommendations.userProfile.totalSections 
                    ? 'Complete your profile for better recommendations' 
                    : 'Profile complete!'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Recommendations List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Recommended Jobs ({recommendations?.total || 0})
            </h2>
            <button
              onClick={() => setShowAdvancedDetails(!showAdvancedDetails)}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              {showAdvancedDetails ? 'Hide' : 'Show'} Advanced Details
            </button>
          </div>

          <div className="space-y-4">
            {recommendations?.data?.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 cursor-pointer border border-gray-200"
                onClick={() => handleJobClick(job)}
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{job.title}</h3>
                      <p className="text-gray-600 mb-2">{job.company}</p>
                      <div className="flex items-center text-sm text-gray-500 mb-3">
                        <span className="mr-4">📍 {job.location}</span>
                        <span>💰 {job.salary}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getMatchColor(job.matchScore)}`}>
                        {job.matchScore}% Match
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{getMatchLabel(job.matchScore)}</p>
                    </div>
                  </div>

                  {/* Enhanced Match Breakdown */}
                  {showAdvancedDetails && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-3">Match Breakdown</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-600">Skills</span>
                            <span className="font-medium">{job.matchDetails.skillMatch}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div 
                              className="bg-blue-500 h-1.5 rounded-full"
                              style={{ width: `${job.matchDetails.skillMatch}%` }}
                            ></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-600">Education</span>
                            <span className="font-medium">{job.matchDetails.educationMatch}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div 
                              className="bg-green-500 h-1.5 rounded-full"
                              style={{ width: `${job.matchDetails.educationMatch}%` }}
                            ></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-600">Experience</span>
                            <span className="font-medium">{job.matchDetails.experienceMatch}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div 
                              className="bg-yellow-500 h-1.5 rounded-full"
                              style={{ width: `${job.matchDetails.experienceMatch}%` }}
                            ></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-600">Location</span>
                            <span className="font-medium">{job.matchDetails.locationMatch}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div 
                              className="bg-purple-500 h-1.5 rounded-full"
                              style={{ width: `${job.matchDetails.locationMatch}%` }}
                            ></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-600">Salary</span>
                            <span className="font-medium">{job.matchDetails.salaryMatch}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div 
                              className="bg-indigo-500 h-1.5 rounded-full"
                              style={{ width: `${job.matchDetails.salaryMatch}%` }}
                            ></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-600">Seniority</span>
                            <span className="font-medium">{job.matchDetails.seniorityMatch}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div 
                              className="bg-pink-500 h-1.5 rounded-full"
                              style={{ width: `${job.matchDetails.seniorityMatch}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 text-xs text-gray-500">
                        Sections with matches: {job.sectionsWithMatches}/6
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center mt-4">
                    <div className="flex flex-wrap gap-1">
                      {job.requirements?.split(',').slice(0, 3).map((req, index) => (
                        <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                          {req.trim()}
                        </span>
                      ))}
                      {job.requirements?.split(',').length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                          +{job.requirements.split(',').length - 3} more
                        </span>
                      )}
                    </div>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      View Details →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Enhanced Job Details Panel */}
        <div className="lg:sticky lg:top-4">
          {selectedJob && matchDetails ? (
            <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Job Match Analysis</h3>
              
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-2">{selectedJob.title}</h4>
                <p className="text-gray-600 mb-3">{selectedJob.company}</p>
                <div className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${getMatchColor(matchDetails.overallScore)}`}>
                  {matchDetails.overallScore}% Overall Match
                </div>
              </div>

              {/* Detailed Match Breakdown */}
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-3">Detailed Match Analysis</h4>
                <div className="space-y-3">
                  {Object.entries({
                    'Skills Match': matchDetails.skillsMatch,
                    'Education Match': matchDetails.educationMatch,
                    'Experience Match': matchDetails.experienceMatch,
                    'Location Match': matchDetails.locationMatch,
                    'Salary Match': matchDetails.salaryMatch,
                    'Seniority Match': matchDetails.seniorityMatch
                  }).map(([label, score]) => (
                    <div key={label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{label}</span>
                        <span className="font-medium">{score}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${score}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Improvement Recommendations */}
              {matchDetails.recommendations && matchDetails.recommendations.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-3">Improvement Suggestions</h4>
                  <div className="space-y-2">
                    {matchDetails.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div className="flex-shrink-0 w-2 h-2 bg-yellow-400 rounded-full mt-2 mr-3"></div>
                        <div>
                          <p className="text-sm text-gray-800">{rec.message}</p>
                          <p className="text-xs text-gray-500 mt-1">Impact: {rec.impact}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors">
                  Apply Now
                </button>
                <button className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors">
                  Save Job
                </button>
                <button className="w-full text-blue-600 py-2 px-4 rounded-lg hover:bg-blue-50 transition-colors">
                  View Full Job Details
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-6 text-center">
              <div className="text-gray-400 mb-2">
                <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-gray-900 font-medium mb-1">Select a Job</h3>
              <p className="text-gray-500 text-sm">Click on any job to see detailed match analysis and improvement suggestions</p>
            </div>
          )}
        </div>
      </div>

      {/* Recommendation Criteria Info */}
      {recommendations?.recommendationCriteria && (
        <div className="mt-8 bg-blue-50 p-6 rounded-lg border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-3">How Recommendations Work</h3>
          <p className="text-blue-800 mb-4">{recommendations.recommendationCriteria.description}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-blue-900 mb-2">Matching Criteria</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                {recommendations.recommendationCriteria.criteria.map((criterion, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    {criterion}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-blue-900 mb-2">System Info</h4>
              <div className="text-sm text-blue-800 space-y-1">
                <div>Minimum match score: {recommendations.recommendationCriteria.minMatchScore}%</div>
                <div>Total jobs analyzed: {recommendations.recommendationCriteria.debugInfo?.totalJobs || 0}</div>
                <div>Candidate jobs: {recommendations.recommendationCriteria.debugInfo?.candidateJobs || 0}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecommendedJobs; 