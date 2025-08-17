import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const RoleSwitchModal = ({ isOpen, onClose, currentUserRole }) => {
  // Determine the target role based on current user role
  const targetRole = currentUserRole === 'employer' ? 'job_seeker' : 'employer';
  const targetRoleDisplay = targetRole === 'job_seeker' ? 'Job Seeker' : 'Employer';
  const currentRoleDisplay = currentUserRole === 'employer' ? 'Employer' : 'Job Seeker';
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleRoleSwitch = async () => {
    setIsLoading(true);
    setMessage('');

    try {
      // Get current user data
      const currentUser = JSON.parse(localStorage.getItem('user'));
      const currentToken = localStorage.getItem('token');

      if (!currentUser || !currentToken) {
        setMessage('❌ No active session found. Please login again.');
        return;
      }

      // Create a new user object with the target role
      const switchedUser = {
        ...currentUser,
        role: targetRole
      };

      // Store the current role session for switching back
      const currentTokenKey = currentUserRole === 'employer' ? 'employerToken' : 'jobSeekerToken';
      const currentUserKey = currentUserRole === 'employer' ? 'employerUser' : 'jobSeekerUser';
      
      localStorage.setItem(currentTokenKey, currentToken);
      localStorage.setItem(currentUserKey, JSON.stringify(currentUser));

      // Switch to target role
      localStorage.setItem('user', JSON.stringify(switchedUser));
      // Keep the same token since it's the same account

      setMessage(`✅ Successfully switched to ${targetRoleDisplay.toLowerCase()} mode!`);

      setTimeout(() => {
        onClose();
        navigate('/dashboard');
      }, 1500);

    } catch (error) {
      console.error('Role switch error:', error);
      setMessage('❌ Failed to switch roles. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setMessage('');
    setIsLoading(false);
    onClose();
  };

  const switchBackToOriginalRole = () => {
    const originalTokenKey = currentUserRole === 'employer' ? 'employerToken' : 'jobSeekerToken';
    const originalUserKey = currentUserRole === 'employer' ? 'employerUser' : 'jobSeekerUser';
    
    const originalToken = localStorage.getItem(originalTokenKey);
    const originalUser = localStorage.getItem(originalUserKey);
    
    if (originalToken && originalUser) {
      // Switch back to original role mode
      localStorage.setItem('token', originalToken);
      localStorage.setItem('user', originalUser);
      
      // Clear target role session
      const targetTokenKey = targetRole === 'job_seeker' ? 'jobSeekerToken' : 'employerToken';
      const targetUserKey = targetRole === 'job_seeker' ? 'jobSeekerUser' : 'employerUser';
      
      localStorage.removeItem(targetTokenKey);
      localStorage.removeItem(targetUserKey);
      
      onClose();
      navigate('/dashboard');
    } else {
      setMessage(`❌ No ${currentRoleDisplay.toLowerCase()} session found. Please login as ${currentRoleDisplay.toLowerCase()} again.`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Switch to {targetRoleDisplay} Mode</h2>
          <p className="text-gray-600">
            {targetRole === 'job_seeker' 
              ? 'Switch to job seeker mode to browse and apply for jobs'
              : 'Switch to employer mode to post and manage jobs'
            }
          </p>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg text-sm ${
            message.includes('✅') 
              ? 'bg-green-100 text-green-700 border border-green-200' 
              : 'bg-red-100 text-red-700 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        {/* Role Switch Confirmation */}
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-700">
              <strong>Current Mode:</strong> {currentRoleDisplay}<br/>
              <strong>Switching To:</strong> {targetRoleDisplay}<br/>
              <strong>Account:</strong> Same account, different role
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleRoleSwitch}
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition duration-200 font-semibold"
            >
              {isLoading ? 'Switching...' : `Switch to ${targetRoleDisplay} Mode`}
            </button>

            <button
              onClick={handleClose}
              className="w-full bg-gray-200 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-300 transition duration-200 font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Switch Back Option */}
        {localStorage.getItem(currentUserRole === 'employer' ? 'employerToken' : 'jobSeekerToken') && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={switchBackToOriginalRole}
              className="w-full text-center text-purple-600 hover:text-purple-700 font-medium"
            >
              ← Switch back to {currentRoleDisplay} Mode
            </button>
          </div>
        )}

        {/* Info */}
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-700">
            <strong>Note:</strong> You can now switch between employer and job seeker modes using your single account. 
            No separate credentials required!
          </p>
        </div>
      </div>
    </div>
  );
};

export default RoleSwitchModal; 