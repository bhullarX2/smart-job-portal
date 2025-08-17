import React, { useState } from 'react';
import { getJobMatchDetails } from '../services/recommendationService';
import JobDetailModal from './JobDetailModal';

const RecommendedJobCard = ({ job, onApplicationSubmitted }) => {
  const [showMatchDetails, setShowMatchDetails] = useState(false);
  const [showJobDetail, setShowJobDetail] = useState(false);
  const [matchDetails, setMatchDetails] = useState(null);
  const [loadingMatch, setLoadingMatch] = useState(false);

  const handleViewMatchDetails = async () => {
    if (!matchDetails && !loadingMatch) {
      setLoadingMatch(true);
      try {
        const response = await getJobMatchDetails(job.id);
        setMatchDetails(response.data);
      } catch (error) {
        console.error('Error fetching match details:', error);
      } finally {
        setLoadingMatch(false);
      }
    }
    setShowMatchDetails(!showMatchDetails);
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

  const getSectionMatchColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-blue-600';
    if (percentage >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
        {/* Job Header */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 cursor-pointer hover:text-blue-600 transition-colors duration-200"
                onClick={() => setShowJobDetail(true)}>
              {job.title}
            </h3>
            <p className="text-gray-600 font-medium">{job.company}</p>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
              <span>📍 {job.location}</span>
              <span>💼 {job.jobType}</span>
              <span>💰 {job.salary}</span>
            </div>
          </div>
          
          {/* Match Score */}
          <div className="text-right">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getMatchColor(job.matchScore)}`}>
              {job.matchScore}% Match
            </div>
            <p className="text-xs text-gray-500 mt-1">{getMatchLabel(job.matchScore)}</p>
          </div>
        </div>

        {/* Job Description */}
        <p className="text-gray-700 text-sm mb-4 line-clamp-3">
          {job.description}
        </p>

        {/* Requirements Tags */}
        {job.requirements && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Requirements:</p>
            <div className="flex flex-wrap gap-2">
              {job.requirements.split(',').map((req, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                  {req.trim()}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={() => setShowJobDetail(true)}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
          >
            View Details
          </button>
          <button
            onClick={handleViewMatchDetails}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors duration-200 text-sm font-medium"
          >
            {loadingMatch ? 'Loading...' : 'Match Details'}
          </button>
        </div>

        {/* Match Details Section */}
        {showMatchDetails && matchDetails && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-3">Why this job matches your profile:</h4>
            <div className="space-y-2">
              {matchDetails.skillsMatch && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Skills Match:</span>
                  <span className={`text-sm font-medium ${getSectionMatchColor(matchDetails.skillsMatch)}`}>
                    {matchDetails.skillsMatch}%
                  </span>
                </div>
              )}
              {matchDetails.educationMatch && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Education Match:</span>
                  <span className={`text-sm font-medium ${getSectionMatchColor(matchDetails.educationMatch)}`}>
                    {matchDetails.educationMatch}%
                  </span>
                </div>
              )}
              {matchDetails.experienceMatch && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Experience Match:</span>
                  <span className={`text-sm font-medium ${getSectionMatchColor(matchDetails.experienceMatch)}`}>
                    {matchDetails.experienceMatch}%
                  </span>
                </div>
              )}
            </div>
            {matchDetails.reasoning && (
              <p className="text-sm text-gray-600 mt-3 italic">
                "{matchDetails.reasoning}"
              </p>
            )}
          </div>
        )}
      </div>

      {/* Job Detail Modal */}
      <JobDetailModal
        job={job}
        isOpen={showJobDetail}
        onClose={() => setShowJobDetail(false)}
        onApplicationSubmitted={onApplicationSubmitted}
      />
    </>
  );
};

export default RecommendedJobCard; 