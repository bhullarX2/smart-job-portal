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

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await getRecommendedJobs(20, 0); // Get up to 20 jobs with minimum 0% match to show all
      console.log('Frontend recommendations response:', response);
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
          Recommended Jobs for You
        </h1>
        <p className="text-gray-600">
          Based on your profile, we found {recommendations?.recommendedCount || 0} jobs that match your skills and experience
        </p>
      </div>

      {/* User Profile Summary */}
      {recommendations?.userProfile && (
        <div className="bg-blue-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold text-blue-900 mb-2">Your Profile Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-medium">Skills:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {recommendations.userProfile.skills.length > 0 ? (
                  recommendations.userProfile.skills.map((skill, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-200 text-blue-800 rounded text-xs">
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-500">No skills listed</span>
                )}
              </div>
            </div>
            <div>
              <span className="font-medium">Experience:</span>
              <p className="text-gray-700">{recommendations.userProfile.experience || 'Not specified'}</p>
            </div>
            <div>
              <span className="font-medium">Location:</span>
              <p className="text-gray-700">{recommendations.userProfile.location || 'Not specified'}</p>
            </div>
            <div>
              <span className="font-medium">Education:</span>
              <p className="text-gray-700">{recommendations.userProfile.education || 'Not specified'}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Jobs List */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {recommendations?.jobs?.map((job) => (
              <div
                key={job.id}
                className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                  selectedJob?.id === job.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                }`}
                onClick={() => handleJobClick(job)}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {job.title}
                    </h3>
                    <p className="text-gray-600 mb-2">{job.company}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>📍 {job.location}</span>
                      <span>💼 {job.jobType}</span>
                      <span>💰 {job.salary}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getMatchColor(job.matchScore)}`}>
                      {job.matchScore}% Match
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {getMatchLabel(job.matchScore)}
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-700 text-sm line-clamp-2 mb-3">
                  {job.description}
                </p>
                
                <div className="flex flex-wrap gap-1">
                  {job.requiredSkills?.slice(0, 3).map((skill, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                      {skill}
                    </span>
                  ))}
                  {job.requiredSkills?.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-500 rounded text-xs">
                      +{job.requiredSkills.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {recommendations?.jobs?.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-4">
                No job recommendations found. Try updating your profile with more skills and experience.
              </div>
              <button 
                onClick={() => navigate('/profile')}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                View Profile
              </button>
            </div>
          )}
        </div>

        {/* Job Details Sidebar */}
        <div className="lg:col-span-1">
          {selectedJob && matchDetails ? (
            <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                {selectedJob.title}
              </h2>
              
              {/* Match Score */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Overall Match</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getMatchColor(matchDetails.matchScore)}`}>
                    {matchDetails.matchScore}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${matchDetails.matchScore}%` }}
                  ></div>
                </div>
              </div>

              {/* Match Breakdown */}
              <div className="space-y-4 mb-6">
                <h3 className="font-semibold text-gray-900">Match Breakdown</h3>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Skills Match</span>
                    <span>{Math.round(matchDetails.matchDetails.skillMatch)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                      className="bg-green-500 h-1.5 rounded-full"
                      style={{ width: `${matchDetails.matchDetails.skillMatch}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Experience Match</span>
                    <span>{Math.round(matchDetails.matchDetails.experienceMatch)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                      className="bg-blue-500 h-1.5 rounded-full"
                      style={{ width: `${matchDetails.matchDetails.experienceMatch}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Location Match</span>
                    <span>{Math.round(matchDetails.matchDetails.locationMatch)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div 
                      className="bg-yellow-500 h-1.5 rounded-full"
                      style={{ width: `${matchDetails.matchDetails.locationMatch}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Skill Gap Analysis */}
              {matchDetails.skillGap.missingSkills.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Skills to Improve</h3>
                  <div className="space-y-2">
                    {matchDetails.skillGap.missingSkills.map((skill, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                        <span className="text-sm text-gray-700">{skill}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {matchDetails.recommendations.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Recommendations</h3>
                  <ul className="space-y-2">
                    {matchDetails.recommendations.map((rec, index) => (
                      <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Job Details */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900">Job Details</h3>
                <div className="text-sm space-y-2">
                  <div>
                    <span className="font-medium">Company:</span> {selectedJob.company}
                  </div>
                  <div>
                    <span className="font-medium">Location:</span> {selectedJob.location}
                  </div>
                  <div>
                    <span className="font-medium">Type:</span> {selectedJob.jobType}
                  </div>
                  <div>
                    <span className="font-medium">Salary:</span> {selectedJob.salary}
                  </div>
                  <div>
                    <span className="font-medium">Experience:</span> {selectedJob.experienceLevel}
                  </div>
                </div>
              </div>

              {/* Apply Button */}
              <button className="w-full mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Apply Now
              </button>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
              <div className="text-gray-500">
                Select a job to see detailed match information
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecommendedJobs; 