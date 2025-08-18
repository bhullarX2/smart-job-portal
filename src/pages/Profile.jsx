import React, { useState, useEffect } from 'react';
import CVBuilder from '../components/CVBuilder';
import EmployerProfileManager from '../components/EmployerProfileManager';
import DeleteAccountModal from '../components/DeleteAccountModal';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [showCVBuilder, setShowCVBuilder] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Helper function to normalize user data and ensure arrays are properly initialized
  const normalizeUserData = (userData) => {
    if (!userData) return null;
    
    return {
      ...userData,
      education: Array.isArray(userData.education) ? userData.education : [],
      skills: Array.isArray(userData.skills) ? userData.skills : [],
      experience: Array.isArray(userData.experience) ? userData.experience : [],
      certifications: Array.isArray(userData.certifications) ? userData.certifications : [],
      projects: Array.isArray(userData.projects) ? userData.projects : [],
      achievements: Array.isArray(userData.achievements) ? userData.achievements : []
    };
  };

  useEffect(() => {
    // Get user data from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        const normalizedUser = normalizeUserData(parsedUser);
        setUser(normalizedUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
        setUser(null);
      }
    }
  }, []);

  const handleProfileUpdated = (updatedUser) => {
    // Normalize the updated user data
    const normalizedUser = normalizeUserData(updatedUser);
    // Update localStorage with new user data
    localStorage.setItem('user', JSON.stringify(normalizedUser));
    setUser(normalizedUser);
    // Hide CV Builder and show profile display
    setShowCVBuilder(false);
  };

  const handleEditProfile = () => {
    setShowCVBuilder(true);
  };

  const handleBackToProfile = () => {
    setShowCVBuilder(false);
  };

  const handleAccountDeleted = () => {
    // This will be called after successful account deletion
    // The modal will handle the redirect
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Loading Profile...</h2>
          <p className="text-gray-600">Please wait while we load your profile data.</p>
        </div>
      </div>
    );
  }

  // Show CV Builder for job seekers or Employer Profile Manager for employers
  if (showCVBuilder) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-6xl mx-auto p-6">
          <div className="mb-6">
            <button
              onClick={handleBackToProfile}
              className="flex items-center text-blue-600 hover:text-blue-800 font-medium"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Profile
            </button>
          </div>
          {user?.role === 'employer' ? (
            <EmployerProfileManager user={user} onProfileUpdated={handleProfileUpdated} />
          ) : (
            <CVBuilder user={user} onProfileUpdated={handleProfileUpdated} />
          )}
        </div>
      </div>
    );
  }

  // Show Profile Display
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">{user.fullName || 'Your Profile'}</h1>
                <p className="text-blue-100 mt-2">{user.email}</p>
                {user.role && (
                  <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-sm mt-2">
                    {user.role === 'employer' ? 'Employer' : 'Job Seeker'}
                  </span>
                )}
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleEditProfile}
                  className="bg-white text-blue-600 px-6 py-3 rounded-lg hover:bg-gray-100 transition duration-200 font-semibold flex items-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  {user.role === 'employer' ? 'Manage Company Profile' : 'Edit Profile (Build CV)'}
                </button>
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition duration-200 font-semibold flex items-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete Account
                </button>
              </div>
            </div>
          </div>

          {/* Rest of the profile content remains the same */}
          <div className="p-6">
            {/* Personal Information */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <span className="mr-2">👤</span>
                Personal Information
              </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <svg className="h-5 w-5 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                  <span className="text-gray-700">{user.email || 'Not provided'}</span>
                    </div>
                    <div className="flex items-center">
                      <svg className="h-5 w-5 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                  <span className="text-gray-700">{user.phone || 'Not provided'}</span>
                    </div>
                    <div className="flex items-center">
                      <svg className="h-5 w-5 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                  <span className="text-gray-700">{user.location || 'Not provided'}</span>
                </div>
                {user.linkedin && (
                  <div className="flex items-center">
                    <svg className="h-5 w-5 text-gray-400 mr-3" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                    <a href={user.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                      LinkedIn Profile
                    </a>
                    </div>
                )}
                {user.github && (
                  <div className="flex items-center">
                    <svg className="h-5 w-5 text-gray-400 mr-3" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                    <a href={user.github} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-800">
                      GitHub Profile
                    </a>
                  </div>
                )}
              </div>
              {user.bio && (
                <div className="mt-4">
                  <h3 className="font-medium text-gray-900 mb-2">Professional Summary</h3>
                  <p className="text-gray-700 leading-relaxed">{user.bio}</p>
                </div>
              )}
                </div>

            {/* Education */}
            {user.education && Array.isArray(user.education) && user.education.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">🎓</span>
                  Education
                </h2>
                <div className="space-y-4">
                  {user.education.map((edu, index) => (
                    <div key={edu.id || index} className="border-l-4 border-blue-500 pl-4">
                      <h3 className="font-semibold text-gray-900">{edu.degree}</h3>
                      <p className="text-gray-600">{edu.institution}</p>
                      <p className="text-gray-500">{edu.year} {edu.gpa && `- GPA: ${edu.gpa}`}</p>
                      {edu.description && <p className="text-gray-700 mt-2">{edu.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

                {/* Skills */}
            {user.skills && Array.isArray(user.skills) && user.skills.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">💻</span>
                  Skills
                </h2>
                  <div className="flex flex-wrap gap-2">
                  {user.skills.map((skill, index) => (
                      <span
                      key={skill.id || index}
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        skill.level === 'Expert' ? 'bg-red-100 text-red-800' :
                        skill.level === 'Advanced' ? 'bg-orange-100 text-orange-800' :
                        skill.level === 'Intermediate' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}
                    >
                      {skill.name} ({skill.level})
                      </span>
                    ))}
                  </div>
              </div>
            )}

            {/* Experience */}
            {user.experience && Array.isArray(user.experience) && user.experience.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">💼</span>
                  Experience
                </h2>
                <div className="space-y-4">
                  {user.experience.map((exp, index) => (
                    <div key={exp.id || index} className="border-l-4 border-green-500 pl-4">
                      <h3 className="font-semibold text-gray-900">{exp.title}</h3>
                      <p className="text-gray-600">{exp.company}</p>
                      <p className="text-gray-500">{exp.duration}</p>
                      {exp.description && <p className="text-gray-700 mt-2">{exp.description}</p>}
                    </div>
                  ))}
                </div>
                  </div>
            )}

            {/* Certifications */}
            {user.certifications && Array.isArray(user.certifications) && user.certifications.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">🏆</span>
                  Certifications
                </h2>
                <div className="space-y-4">
                  {user.certifications.map((cert, index) => (
                    <div key={cert.id || index} className="border-l-4 border-purple-500 pl-4">
                      <h3 className="font-semibold text-gray-900">{cert.name}</h3>
                      <p className="text-gray-600">{cert.issuer}</p>
                      <p className="text-gray-500">{cert.date}</p>
                      {cert.description && <p className="text-gray-700 mt-2">{cert.description}</p>}
                  </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {user.projects && Array.isArray(user.projects) && user.projects.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">🚀</span>
                  Projects
                </h2>
                <div className="space-y-4">
                  {user.projects.map((project, index) => (
                    <div key={project.id || index} className="border-l-4 border-orange-500 pl-4">
                      <h3 className="font-semibold text-gray-900">{project.name}</h3>
                      {project.technologies && (
                        <p className="text-gray-600">
                          Technologies: {Array.isArray(project.technologies) ? project.technologies.join(', ') : project.technologies}
                        </p>
                      )}
                      {project.link && (
                        <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 text-sm">
                          View Project
                        </a>
                      )}
                      {project.description && <p className="text-gray-700 mt-2">{project.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Achievements */}
            {user.achievements && Array.isArray(user.achievements) && user.achievements.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">⭐</span>
                  Achievements
                </h2>
                <div className="space-y-4">
                  {user.achievements.map((achievement, index) => (
                    <div key={achievement.id || index} className="border-l-4 border-yellow-500 pl-4">
                      <h3 className="font-semibold text-gray-900">{achievement.title}</h3>
                      <p className="text-gray-500">{achievement.date}</p>
                      {achievement.description && <p className="text-gray-700 mt-2">{achievement.description}</p>}
                  </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {(!user.education || !Array.isArray(user.education) || user.education.length === 0) &&
             (!user.skills || !Array.isArray(user.skills) || user.skills.length === 0) &&
             (!user.experience || !Array.isArray(user.experience) || user.experience.length === 0) &&
             (!user.certifications || !Array.isArray(user.certifications) || user.certifications.length === 0) &&
             (!user.projects || !Array.isArray(user.projects) || user.projects.length === 0) &&
             (!user.achievements || !Array.isArray(user.achievements) || user.achievements.length === 0) && (
              <div className="text-center py-12">
                <div className="text-gray-500 mb-4">
                  <p className="text-lg mb-2">Your CV is empty</p>
                  <p className="text-sm">Start building your professional CV by adding your information</p>
                </div>
                <button
                  onClick={handleEditProfile}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200 font-medium"
                >
                  Build Your CV
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Account Modal */}
      <DeleteAccountModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onAccountDeleted={handleAccountDeleted}
      />
    </div>
  );
};

export default Profile;
