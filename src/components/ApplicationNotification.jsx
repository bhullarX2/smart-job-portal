import React, { useState } from 'react';

const ApplicationNotification = ({ application, onStatusUpdate }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'shortlisted': return 'bg-green-100 text-green-800 border-green-200';
      case 'interview': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      case 'hired': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'shortlisted': return '✅';
      case 'interview': return '📞';
      case 'rejected': return '❌';
      case 'hired': return '🎉';
      default: return '📋';
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'pending': return 'Your application is under review';
      case 'shortlisted': return 'Congratulations! You have been shortlisted';
      case 'interview': return 'You have been invited for an interview';
      case 'rejected': return 'Thank you for your interest, but we have decided to move forward with other candidates';
      case 'hired': return 'Congratulations! You have been hired!';
      default: return 'Application status updated';
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    if (isUpdating) return;
    
    setIsUpdating(true);
    try {
      if (onStatusUpdate) {
        await onStatusUpdate(application.jobId, application.id, newStatus);
      }
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleClose = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className={`fixed top-4 right-4 max-w-md w-full bg-white rounded-lg shadow-lg border-l-4 ${getStatusColor(application.status)} z-50 transition-all duration-300`}>
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">{getStatusIcon(application.status)}</div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 mb-1">
                {application.jobTitle}
              </h4>
              <p className="text-sm text-gray-600 mb-2">
                {application.companyName}
              </p>
              <p className="text-sm font-medium">
                {getStatusMessage(application.status)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Updated {new Date(application.appliedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Action buttons for employers */}
        {application.status === 'pending' && (
          <div className="mt-3 flex space-x-2">
            <button
              onClick={() => handleStatusUpdate('shortlisted')}
              disabled={isUpdating}
              className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 disabled:opacity-50"
            >
              {isUpdating ? 'Updating...' : 'Shortlist'}
            </button>
            <button
              onClick={() => handleStatusUpdate('interview')}
              disabled={isUpdating}
              className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isUpdating ? 'Updating...' : 'Interview'}
            </button>
            <button
              onClick={() => handleStatusUpdate('rejected')}
              disabled={isUpdating}
              className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 disabled:opacity-50"
            >
              {isUpdating ? 'Updating...' : 'Reject'}
            </button>
          </div>
        )}

        {application.status === 'shortlisted' && (
          <div className="mt-3 flex space-x-2">
            <button
              onClick={() => handleStatusUpdate('interview')}
              disabled={isUpdating}
              className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isUpdating ? 'Updating...' : 'Schedule Interview'}
            </button>
            <button
              onClick={() => handleStatusUpdate('hired')}
              disabled={isUpdating}
              className="px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 disabled:opacity-50"
            >
              {isUpdating ? 'Updating...' : 'Hire'}
            </button>
          </div>
        )}

        {application.status === 'interview' && (
          <div className="mt-3 flex space-x-2">
            <button
              onClick={() => handleStatusUpdate('hired')}
              disabled={isUpdating}
              className="px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 disabled:opacity-50"
            >
              {isUpdating ? 'Updating...' : 'Hire'}
            </button>
            <button
              onClick={() => handleStatusUpdate('rejected')}
              disabled={isUpdating}
              className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 disabled:opacity-50"
            >
              {isUpdating ? 'Updating...' : 'Reject'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationNotification; 