import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import RoleSwitchModal from './RoleSwitchModal';
import ProfileMenuModal from './ProfileMenuModal';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [showRoleSwitchModal, setShowRoleSwitchModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Check for user in localStorage or sessionStorage
    const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('employerToken');
    localStorage.removeItem('employerUser');
    localStorage.removeItem('jobSeekerToken');
    localStorage.removeItem('jobSeekerUser');
    sessionStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const handleFindJobsClick = (e) => {
    // If user is an employer, show role switch modal
    if (user && user.role === 'employer') {
      e.preventDefault();
      setShowRoleSwitchModal(true);
    }
    // If user is a job seeker or not logged in, proceed normally
  };

  const handlePostJobClick = (e) => {
    // If user is a job seeker, show role switch modal
    if (user && user.role === 'job_seeker') {
      e.preventDefault();
      setShowRoleSwitchModal(true);
    }
    // If user is an employer or not logged in, proceed normally
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <img 
                src="/assets/logo.png" 
                alt="Smart Job Portal Logo" 
                className="w-16 h-16 object-contain"
              />
              <span className="ml-2 text-xl font-bold text-blue-600">Smart Job Portal</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8 ml-12">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md text-sm font-medium transition duration-200 ${
                isActive('/') 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
              }`}
            >
              Home
            </Link>
            {user && (
              <Link
                to="/dashboard"
                className={`px-3 py-2 rounded-md text-sm font-medium transition duration-200 ${
                  isActive('/dashboard') 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                Dashboard
              </Link>
            )}
            <Link
              to="/find-job"
              onClick={handleFindJobsClick}
              className={`px-3 py-2 rounded-md text-sm font-medium transition duration-200 ${
                isActive('/find-job') 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
              }`}
            >
              Find Jobs
            </Link>
            {user && user.role === 'employer' && (
              <Link
                to="/post-job"
                className={`px-3 py-2 rounded-md text-sm font-medium transition duration-200 ${
                  isActive('/post-job') 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                Post Job
              </Link>
            )}
            {user && user.role === 'job_seeker' && (
              <Link
                to="/post-job"
                onClick={handlePostJobClick}
                className={`px-3 py-2 rounded-md text-sm font-medium transition duration-200 ${
                  isActive('/post-job') 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                Post a Job
              </Link>
            )}
            <Link
              to="/about"
              className={`px-3 py-2 rounded-md text-sm font-medium transition duration-200 ${
                isActive('/about') 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
              }`}
            >
              About Us
            </Link>
            <Link
              to="/contact"
              className={`px-3 py-2 rounded-md text-sm font-medium transition duration-200 ${
                isActive('/contact') 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
              }`}
            >
              Contact
            </Link>
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">
                    {user.role === 'employer' ? 'Employer' : 'Job Seeker'}
                  </span>
                  {/* Show role switch indicator */}
                  {user.role === 'job_seeker' && localStorage.getItem('employerToken') && (
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                      Switched
                    </span>
                  )}
                  {user.role === 'employer' && localStorage.getItem('jobSeekerToken') && (
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                      Switched
                    </span>
                  )}
                </div>
                <button
                  onClick={() => navigate('/profile')}
                  className="text-gray-700 hover:text-blue-600 font-medium cursor-pointer"
                >
                  {user.fullName || 'Profile'}
                </button>
                {/* Switch back to original role button */}
                {user.role === 'job_seeker' && localStorage.getItem('employerToken') && (
                  <button
                    onClick={() => {
                      const employerToken = localStorage.getItem('employerToken');
                      const employerUser = localStorage.getItem('employerUser');
                      
                      if (employerToken && employerUser) {
                        localStorage.setItem('token', employerToken);
                        localStorage.setItem('user', employerUser);
                        localStorage.removeItem('jobSeekerToken');
                        localStorage.removeItem('jobSeekerUser');
                        window.location.reload();
                      }
                    }}
                    className="bg-purple-600 text-white px-2.5 py-1.5 rounded-md hover:bg-purple-700 transition duration-200 font-medium text-xs"
                  >
                    Switch to Employer
                  </button>
                )}
                {user.role === 'employer' && localStorage.getItem('jobSeekerToken') && (
                  <button
                    onClick={() => {
                      const jobSeekerToken = localStorage.getItem('jobSeekerToken');
                      const jobSeekerUser = localStorage.getItem('jobSeekerUser');
                      
                      if (jobSeekerToken && jobSeekerUser) {
                        localStorage.setItem('token', jobSeekerToken);
                        localStorage.setItem('user', jobSeekerUser);
                        localStorage.removeItem('employerToken');
                        localStorage.removeItem('employerUser');
                        window.location.reload();
                      }
                    }}
                    className="bg-purple-600 text-white px-2.5 py-1.5 rounded-md hover:bg-purple-700 transition duration-200 font-medium text-xs"
                  >
                    Switch to Job Seeker
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition duration-200 font-medium"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-blue-600 font-medium"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200 font-medium"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-blue-600 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
            <Link
              to="/"
              className={`block px-3 py-2 rounded-md text-base font-medium ${
                isActive('/') 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            {user && (
              <Link
                to="/dashboard"
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive('/dashboard') 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Dashboard
              </Link>
            )}
            <Link
              to="/find-job"
              className={`block px-3 py-2 rounded-md text-base font-medium ${
                isActive('/find-job') 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Find Jobs
            </Link>
            {user && user.role === 'employer' && (
              <Link
                to="/post-job"
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive('/post-job') 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Post a Job
              </Link>
            )}
            {user && user.role === 'job_seeker' && (
              <Link
                to="/post-job"
                onClick={(e) => {
                  handlePostJobClick(e);
                  setIsMenuOpen(false);
                }}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  isActive('/post-job') 
                    ? 'text-blue-600 bg-blue-50' 
                    : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                Post a Job
              </Link>
            )}
            <Link
              to="/contact"
              className={`block px-3 py-2 rounded-md text-base font-medium ${
                isActive('/contact') 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              Contact
            </Link>
            
            {/* Mobile User Menu */}
            <div className="pt-4 pb-3 border-t border-gray-200">
              {user ? (
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      navigate('/profile');
                      setIsMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 text-base font-medium text-gray-700 hover:text-blue-600"
                  >
                    {user.fullName || 'Profile'}
                  </button>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 text-base font-medium text-red-600 hover:text-red-700"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Link
                    to="/login"
                    className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-blue-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="block px-3 py-2 text-base font-medium text-blue-600 hover:text-blue-700"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>

    {/* Role Switch Modal */}
    <RoleSwitchModal
      isOpen={showRoleSwitchModal}
      onClose={() => setShowRoleSwitchModal(false)}
      currentUserRole={user?.role}
    />

    {/* Profile Menu Modal */}
    <ProfileMenuModal
      isOpen={showProfileModal}
      onClose={() => setShowProfileModal(false)}
      user={user}
    />
  </>
  );
};

export default Navbar; 