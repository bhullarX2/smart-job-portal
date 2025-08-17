import React, { useState } from 'react';
import { deleteJob, updateJobStatus } from '../services/employerService';

const JobActions = ({ job, onJobDeleted, onJobUpdated, onEditClick }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [message, setMessage] = useState('');

  const handleDeleteJob = async () => {
    setIsDeleting(true);
    setMessage('');
    
    try {
      const response = await deleteJob(job.id);
      
      if (response.success) {
        setMessage('✅ Job deleted successfully!');
        setTimeout(() => {
          setMessage('');
          setShowDeleteConfirm(false);
          onJobDeleted();
        }, 2000);
      } else {
        setMessage(`❌ Failed to delete job: ${response.message}`);
        setTimeout(() => setMessage(''), 5000);
      }
    } catch (error) {
      console.error('Error deleting job:', error);
      setMessage('❌ Error deleting job. Please try again.');
      setTimeout(() => setMessage(''), 5000);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setIsUpdatingStatus(true);
    setMessage('');
    
    try {
      const response = await updateJobStatus(job.id, newStatus);
      
      if (response.success) {
        setMessage(`Job status updated to ${newStatus}!`);
        setTimeout(() => {
          setMessage('');
          onJobUpdated();
        }, 2000);
      } else {
        setMessage('Failed to update job status. Please try again.');
        setTimeout(() => setMessage(''), 5000);
      }
    } catch (error) {
      console.error('Error updating job status:', error);
      setMessage('Error updating job status. Please try again.');
      setTimeout(() => setMessage(''), 5000);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const getStatusOptions = () => {
    const options = [
      { value: 'active', label: 'Active', color: 'text-green-600' },
      { value: 'paused', label: 'Paused', color: 'text-yellow-600' },
      { value: 'closed', label: 'Closed', color: 'text-red-600' }
    ];
    
    // Filter out current status
    return options.filter(option => option.value !== job.status);
  };

  return (
    <div className="flex items-center space-x-2 relative">
      {message && (
        <div className={`absolute -top-8 left-0 right-0 p-2 text-center text-sm rounded-md ${
          message.includes('successfully') || message.includes('updated')
            ? 'text-green-600 bg-green-50 border border-green-200' 
            : 'text-red-600 bg-red-50 border border-red-200'
        }`}>
          {message}
        </div>
      )}
      
      {/* Status Dropdown */}
      <div className="relative">
        <select
          onChange={(e) => handleStatusChange(e.target.value)}
          disabled={isUpdatingStatus}
          className="px-2 py-1 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500 disabled:opacity-50"
          defaultValue=""
        >
          <option value="" disabled>Status</option>
          {getStatusOptions().map(option => (
            <option key={option.value} value={option.value} className={option.color}>
              {option.label}
            </option>
          ))}
        </select>
        {isUpdatingStatus && (
          <span className="absolute right-1 top-1 text-xs animate-spin">🔄</span>
        )}
      </div>

      {/* Edit Button */}
      <button
        onClick={onEditClick}
        className="px-3 py-1 text-sm text-purple-600 hover:bg-purple-50 rounded-md transition-colors duration-200"
      >
        Edit
      </button>

      {/* Delete Button */}
      <button
        onClick={() => setShowDeleteConfirm(true)}
        className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors duration-200"
      >
        Delete
      </button>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the job "{job.title}"? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteJob}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {isDeleting ? (
                  <>
                    <span className="animate-spin text-sm">🔄</span>
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobActions; 