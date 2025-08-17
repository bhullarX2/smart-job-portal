import React, { useState } from 'react';
import JobDetailModal from './JobDetailModal';

const JobCard = ({ job, onApplicationSubmitted }) => {
  const [showJobDetail, setShowJobDetail] = useState(false);

  const getTimeAgo = (dateString) => {
    if (!dateString) return 'Recently';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Recently';
      
      const now = new Date();
      const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
      
      if (diffInHours < 1) return 'Just now';
      if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
      
      const diffInDays = Math.floor(diffInHours / 24);
      if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
      
      const diffInWeeks = Math.floor(diffInDays / 7);
      return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`;
    } catch (error) {
      console.error('Error parsing date:', error);
      return 'Recently';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors duration-200" 
                onClick={() => setShowJobDetail(true)}>
              {job.title || 'Untitled Position'}
            </h3>
            <p className="text-gray-600 font-medium">{job.company || 'Company not specified'}</p>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
              <span>📍 {job.location || 'Location not specified'}</span>
              <span>⏰ {job.jobType || 'Job type not specified'}</span>
              <span>💰 {job.salary || 'Salary not specified'}</span>
              <span>📊 {job.experienceLevel || 'Experience not specified'}</span>
            </div>
            {job.description && (
              <p className="text-gray-600 mt-3 text-sm line-clamp-2">
                {job.description}
              </p>
            )}
            <div className="flex items-center space-x-2 mt-3">
              {job.status && (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
                  {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                </span>
              )}
              <span className="text-xs text-gray-500">
                Posted {job.createdAt ? getTimeAgo(job.createdAt) : 'Recently'}
              </span>
              {job.applications && (
                <span className="text-xs text-gray-500">
                  • {job.applications.length} application{job.applications.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
          
          <div className="text-right ml-4">
            {(!job.status || job.status === 'active') ? (
              <button
                onClick={() => setShowJobDetail(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
              >
                View Details
              </button>
            ) : (
              <span className="px-4 py-2 bg-gray-300 text-gray-600 rounded-md text-sm font-medium cursor-not-allowed">
                {job.status === 'paused' ? 'Paused' : 'Closed'}
              </span>
            )}
          </div>
        </div>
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

export default JobCard; 