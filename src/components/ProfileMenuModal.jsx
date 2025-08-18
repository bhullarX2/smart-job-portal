import React from 'react';
import { useNavigate } from 'react-router-dom';

const ProfileMenuModal = ({ isOpen, onClose, user }) => {
  const navigate = useNavigate();

  if (!isOpen || !user) return null;

  const handleViewProfile = () => {
    onClose();
    navigate('/profile');
  };

  const handleEditProfile = () => {
    onClose();
    navigate('/profile');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('employerToken');
    localStorage.removeItem('employerUser');
    localStorage.removeItem('jobSeekerToken');
    localStorage.removeItem('jobSeekerUser');
    sessionStorage.removeItem('user');
    onClose();
    navigate('/');
  };

  // Helper function to safely get array length
  const getArrayLength = (array) => {
    return Array.isArray(array) ? array.length : 0;
  };

  // Profile sections with icons and counts
  const profileSections = [
    { name: 'Personal Info', icon: '👤', count: 1, color: 'bg-gray-100' },
    { name: 'Education', icon: '🎓', count: getArrayLength(user.education), color: 'bg-orange-100' },
    { name: 'Skills', icon: '💼', count: getArrayLength(user.skills), color: 'bg-amber-100' },
    { name: 'Experience', icon: '💼', count: getArrayLength(user.experience), color: 'bg-amber-100' },
    { name: 'Certifications', icon: '🏆', count: getArrayLength(user.certifications), color: 'bg-orange-100' },
    { name: 'Projects', icon: '📁', count: getArrayLength(user.projects), color: 'bg-blue-100' },
    { name: 'Achievements', icon: '⭐', count: getArrayLength(user.achievements), color: 'bg-yellow-100' },
    { name: 'Hobbies', icon: '❤️', count: getArrayLength(user.hobbies), color: 'bg-red-100' }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Blue Header Section */}
        <div className="bg-blue-600 px-6 py-6 text-white rounded-t-lg relative">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* User Info */}
          <div className="flex items-center space-x-4">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
              {user.profileImage ? (
                <img 
                  src={user.profileImage} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-white text-2xl">👤</span>
              )}
            </div>

            {/* User Details */}
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white mb-1">
                {user.fullName || 'User'}
              </h2>
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-white">📧</span>
                <p className="text-blue-100 text-sm">
                  {user.email}
                </p>
              </div>
              <span className="inline-block px-3 py-1 bg-blue-500 rounded-full text-sm font-medium text-white">
                {user.role === 'employer' ? 'Employer' : 'Job Seeker'}
              </span>
            </div>
          </div>
        </div>

        {/* White Content Section */}
        <div className="p-6">
          {/* Profile Sections */}
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Profile Sections</h3>
            <div className="grid grid-cols-2 gap-3">
              {profileSections.map((section, index) => (
                <div
                  key={index}
                  className={`${section.color} rounded-lg p-3 cursor-pointer hover:shadow-md transition-shadow duration-200`}
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{section.icon}</span>
                    <div className="flex-1">
                      <span className="text-sm font-medium text-gray-700">
                        {section.name}
                      </span>
                      {section.count > 0 && (
                        <span className="text-xs text-gray-500 ml-1">
                          ({section.count})
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button 
              onClick={handleViewProfile} 
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium flex items-center justify-center space-x-2"
            >
              <span className="text-white">👁️</span>
              <span>View Profile</span>
            </button>
            <button 
              onClick={handleEditProfile} 
              className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium flex items-center justify-center space-x-2"
            >
              <span className="text-white">✏️</span>
              <span>{user?.role === 'employer' ? 'Manage Company Profile' : 'Edit Profile (Build CV)'}</span>
            </button>
            <button 
              onClick={handleLogout} 
              className="w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 font-medium flex items-center justify-center space-x-2"
            >
              <span className="text-white">🚪</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileMenuModal; 