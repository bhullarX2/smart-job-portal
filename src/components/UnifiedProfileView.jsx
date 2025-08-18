import React, { useState, useEffect } from 'react';
import CVBuilder from './CVBuilder';
import EmployerProfileManager from './EmployerProfileManager';

const UnifiedProfileView = ({ user, onProfileUpdated }) => {
  const [showCVBuilder, setShowCVBuilder] = useState(false);
  const [profileData, setProfileData] = useState({
    personalInfo: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      bio: '',
      linkedin: '',
      github: ''
    },
    education: [],
    skills: [],
    experience: [],
    certifications: [],
    projects: [],
    achievements: [],
    hobbies: []
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        personalInfo: {
          fullName: user.fullName || '',
          email: user.email || '',
          phone: user.phone || '',
          location: user.location || user.profile?.location || '',
          bio: user.bio || user.profile?.bio || '',
          linkedin: user.linkedin || user.profile?.linkedin || '',
          github: user.github || user.profile?.github || ''
        },
        education: user.educationHistory || [],
        skills: user.skills || user.profile?.skills || [],
        experience: user.experience || user.jobExperience || [],
        certifications: user.certifications || [],
        projects: user.projects || [],
        achievements: user.achievements || [],
        hobbies: user.hobbies || []
      });
    }
  }, [user]);

  const handleEditProfile = () => {
    setShowCVBuilder(true);
  };

  const handleProfileUpdated = (updatedProfile) => {
    // Update the profile data with new information
    setProfileData(updatedProfile);
    
    // Call the parent's onProfileUpdated function
    if (onProfileUpdated) {
      onProfileUpdated(updatedProfile);
    }
    
    // Return to profile view
    setShowCVBuilder(false);
  };

  const handleBackToProfile = () => {
    setShowCVBuilder(false);
  };

  // If CV Builder is active, show it
  if (showCVBuilder) {
    return (
      user?.role === 'employer' ? (
        <EmployerProfileManager 
          user={user} 
          onProfileUpdated={handleProfileUpdated}
        />
      ) : (
        <CVBuilder 
          user={user} 
          onProfileUpdated={handleProfileUpdated}
          onBack={handleBackToProfile}
        />
      )
    );
  }

  // Show unified profile view
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-8 text-white rounded-t-lg">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">{profileData.personalInfo.fullName || 'Your Profile'}</h1>
                <p className="text-blue-100 mt-2">{profileData.personalInfo.email}</p>
                {user?.role && (
                  <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-sm mt-2">
                    {user.role === 'employer' ? 'Employer' : 'Job Seeker'}
                  </span>
                )}
              </div>
              <button
                onClick={handleEditProfile}
                className="bg-white text-blue-600 px-6 py-3 rounded-lg hover:bg-gray-100 transition duration-200 font-semibold flex items-center space-x-2"
              >
                <span>✏️</span>
                <span>{user?.role === 'employer' ? 'Manage Company Profile' : 'Edit Profile (Build CV)'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Basic Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Personal Information */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <span className="mr-2">👤</span>
                Personal Information
              </h3>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-600">Full Name:</span>
                  <p className="text-gray-900">{profileData.personalInfo.fullName || 'Not provided'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Email:</span>
                  <p className="text-gray-900">{profileData.personalInfo.email || 'Not provided'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Phone:</span>
                  <p className="text-gray-900">{profileData.personalInfo.phone || 'Not provided'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Location:</span>
                  <p className="text-gray-900">{profileData.personalInfo.location || 'Not provided'}</p>
                </div>
                {profileData.personalInfo.bio && (
                  <div>
                    <span className="text-sm font-medium text-gray-600">Professional Summary:</span>
                    <p className="text-gray-900 mt-1">{profileData.personalInfo.bio}</p>
                  </div>
                )}
                {(profileData.personalInfo.linkedin || profileData.personalInfo.github) && (
                  <div>
                    <span className="text-sm font-medium text-gray-600">Social Links:</span>
                    <div className="mt-1 space-y-1">
                      {profileData.personalInfo.linkedin && (
                        <a href={profileData.personalInfo.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 text-sm block">
                          LinkedIn
                        </a>
                      )}
                      {profileData.personalInfo.github && (
                        <a href={profileData.personalInfo.github} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 text-sm block">
                          GitHub
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Skills */}
            {profileData.skills && Array.isArray(profileData.skills) && profileData.skills.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">💻</span>
                  Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {profileData.skills.map((skill, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                      {typeof skill === 'string' ? skill : skill.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Hobbies */}
            {profileData.hobbies && Array.isArray(profileData.hobbies) && profileData.hobbies.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">🎯</span>
                  Hobbies & Interests
                </h3>
                <div className="space-y-2">
                  {profileData.hobbies.map((hobby, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-700">{hobby}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Experience & Education */}
          <div className="lg:col-span-2 space-y-6">
            {/* Education */}
            {profileData.education && Array.isArray(profileData.education) && profileData.education.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">🎓</span>
                  Education
                </h3>
                <div className="space-y-4">
                  {profileData.education.map((edu, index) => (
                    <div key={index} className="border-l-2 border-blue-500 pl-4">
                      <h4 className="font-medium text-gray-900">{edu.degree}</h4>
                      <p className="text-gray-600">{edu.institution}</p>
                      <p className="text-sm text-gray-500">{edu.year}</p>
                      {edu.gpa && (
                        <p className="text-sm text-gray-500">GPA: {edu.gpa}</p>
                      )}
                      {edu.description && (
                        <p className="text-gray-700 mt-2 text-sm">{edu.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Work Experience */}
            {profileData.experience && Array.isArray(profileData.experience) && profileData.experience.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">💼</span>
                  Work Experience
                </h3>
                <div className="space-y-4">
                  {profileData.experience.map((exp, index) => (
                    <div key={index} className="border-l-2 border-green-500 pl-4">
                      <h4 className="font-medium text-gray-900">{exp.jobTitle || exp.title}</h4>
                      <p className="text-gray-600">{exp.company}</p>
                      <p className="text-sm text-gray-500">{exp.duration || exp.year}</p>
                      {exp.description && (
                        <p className="text-gray-700 mt-2 text-sm">{exp.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {profileData.projects && Array.isArray(profileData.projects) && profileData.projects.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">🚀</span>
                  Projects
                </h3>
                <div className="space-y-4">
                  {profileData.projects.map((project, index) => (
                    <div key={index} className="border-l-2 border-orange-500 pl-4">
                      <h4 className="font-medium text-gray-900">{project.name}</h4>
                      <p className="text-gray-600">{project.technologies}</p>
                      {project.link && (
                        <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 text-sm block">
                          View Project
                        </a>
                      )}
                      {project.description && (
                        <p className="text-gray-700 mt-2 text-sm">{project.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Certifications */}
            {profileData.certifications && Array.isArray(profileData.certifications) && profileData.certifications.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">🏆</span>
                  Certifications
                </h3>
                <div className="space-y-4">
                  {profileData.certifications.map((cert, index) => (
                    <div key={index} className="border-l-2 border-purple-500 pl-4">
                      <h4 className="font-medium text-gray-900">{cert.name}</h4>
                      <p className="text-gray-600">{cert.issuer}</p>
                      <p className="text-sm text-gray-500">{cert.date}</p>
                      {cert.description && (
                        <p className="text-gray-700 mt-2 text-sm">{cert.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Achievements */}
            {profileData.achievements && Array.isArray(profileData.achievements) && profileData.achievements.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <span className="mr-2">⭐</span>
                  Achievements
                </h3>
                <div className="space-y-3">
                  {profileData.achievements.map((achievement, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <span className="text-yellow-500 mt-1">🏆</span>
                      <div>
                        <h4 className="font-medium text-gray-900">{achievement.title}</h4>
                        <p className="text-sm text-gray-500">{achievement.date}</p>
                        <p className="text-gray-700 mt-1 text-sm">{achievement.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Empty State */}
        {(!profileData.personalInfo.fullName && 
          (!profileData.education || !Array.isArray(profileData.education) || profileData.education.length === 0) && 
          (!profileData.skills || !Array.isArray(profileData.skills) || profileData.skills.length === 0) && 
          (!profileData.experience || !Array.isArray(profileData.experience) || profileData.experience.length === 0)) && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <div className="text-6xl mb-4">👤</div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">Complete Your Profile</h3>
            <p className="text-gray-500 mb-6">
              Add your personal information, education, skills, and experience to create a complete professional profile.
            </p>
            <button
              onClick={handleEditProfile}
              className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 font-medium"
            >
              Start Building Profile
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnifiedProfileView; 