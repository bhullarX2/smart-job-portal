import React, { useState, useEffect, useCallback } from 'react';
import { getUserById } from '../services/userService';

const ApplicationDetailModal = ({ application, job, onClose, onStatusUpdate }) => {
  const [applicantProfile, setApplicantProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState(application?.status || 'pending');
  const [error, setError] = useState(null);

  const fetchApplicantProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching profile for applicant ID:', application.applicant);
      
      const response = await getUserById(application.applicant);
      console.log('Profile fetch response:', response);
      
      if (response.success && response.data) {
        console.log('Setting applicant profile:', response.data);
        setApplicantProfile(response.data);
      } else {
        console.error('Failed to fetch profile:', response);
        setError('Failed to load applicant profile');
      }
    } catch (error) {
      console.error('Error fetching applicant profile:', error);
      setError('Error loading applicant profile: ' + error.message);
    } finally {
      setLoading(false);
    }
  }, [application?.applicant]);

  useEffect(() => {
    if (application) {
      console.log('Application data:', application);
      
      // Use profile data from application if available, otherwise fetch it
      if (application.applicantProfile && Object.keys(application.applicantProfile).length > 0) {
        console.log('Using profile data from application:', application.applicantProfile);
        setApplicantProfile(application.applicantProfile);
        setLoading(false);
      } else if (application.applicant) {
        console.log('Fetching profile data for applicant:', application.applicant);
        fetchApplicantProfile();
      } else {
        console.log('No applicant ID found in application');
        setLoading(false);
        setError('No applicant information available');
      }
    }
  }, [application, fetchApplicantProfile]);

  const handleStatusUpdate = async () => {
    console.log('🔍 Status Update Button Clicked!');
    console.log('Application ID:', application.id);
    console.log('Current Status:', application.status);
    console.log('New Status:', newStatus);
    console.log('Status Changed:', newStatus !== application.status);
    
    if (newStatus === application.status) {
      console.log('❌ Status not changed, returning early');
      return;
    }
    
    console.log('✅ Proceeding with status update...');
    setUpdating(true);
    
    try {
      console.log('📞 Calling onStatusUpdate function...');
      await onStatusUpdate(application.id, newStatus);
      console.log('✅ Status update successful!');
      onClose();
    } catch (error) {
      console.error('❌ Error updating status:', error);
      // Don't show error to user, just log it and continue
      // The parent component will handle success/error messages
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'under_review': return 'bg-blue-100 text-blue-800';
      case 'shortlisted': return 'bg-green-100 text-green-800';
      case 'interview_scheduled': return 'bg-purple-100 text-purple-800';
      case 'hired': return 'bg-emerald-100 text-emerald-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const appDate = new Date(date);
    const diffTime = Math.abs(now - appDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  // Add error boundary for the entire component
  if (error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full p-6">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-red-600 mb-4">Error Loading Application</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">Application Details</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
            >
              ×
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="ml-3 text-gray-600">Loading applicant profile...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Application Information */}
              <div className="space-y-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Application Information</h3>
                  
                  {/* Job Information */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
                    <h4 className="font-medium text-gray-900 mb-3">Job Details</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Position:</span>
                        <span className="text-sm font-medium text-gray-900">{job?.title}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Company:</span>
                        <span className="text-sm font-medium text-gray-900">{job?.company}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Location:</span>
                        <span className="text-sm font-medium text-gray-900">{job?.location}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Job Type:</span>
                        <span className="text-sm font-medium text-gray-900">{job?.jobType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Salary:</span>
                        <span className="text-sm font-medium text-gray-900">{job?.salary}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Experience Level:</span>
                        <span className="text-sm font-medium text-gray-900">{job?.experienceLevel}</span>
                      </div>
                    </div>
                  </div>

                  {/* Job Description */}
                  {job?.description && (
                    <div className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
                      <h4 className="font-medium text-gray-900 mb-3">Job Description</h4>
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {job.description}
                      </p>
                    </div>
                  )}

                  {/* Job Requirements */}
                  {job?.requiredSkills && job.requiredSkills.length > 0 && (
                    <div className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
                      <h4 className="font-medium text-gray-900 mb-3">Required Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {job.requiredSkills.map((skill, index) => (
                          <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Application Status */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
                    <h4 className="font-medium text-gray-900 mb-3">Application Status</h4>
                    <div className="flex items-center justify-between">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
                        {application.status.replace('_', ' ').charAt(0).toUpperCase() + application.status.replace('_', ' ').slice(1)}
                      </span>
                      <p className="text-sm text-gray-500">Applied {getTimeAgo(application.appliedAt)}</p>
                    </div>
                  </div>

                  {/* Cover Letter */}
                  {application.coverLetter && (
                    <div className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
                      <h4 className="font-medium text-gray-900 mb-3">Cover Letter</h4>
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {application.coverLetter}
                      </p>
                    </div>
                  )}

                  {/* Resume */}
                  {application.resume && (
                    <div className="bg-white rounded-lg p-4 border border-gray-200 mb-4">
                      <h4 className="font-medium text-gray-900 mb-3">Resume</h4>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{application.resume.originalName}</p>
                          <p className="text-xs text-gray-500">{(application.resume.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                        <a
                          href={`http://localhost:5001/api/v1/jobs/${job.id}/resume/${application.id}`}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors duration-200"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Download
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Status Update */}
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <h4 className="font-medium text-gray-900 mb-3">Update Status</h4>
                    <div className="flex items-center space-x-3">
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="pending">Pending</option>
                        <option value="under_review">Under Review</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="interview">Interview Scheduled</option>
                        <option value="hired">Hired</option>
                        <option value="rejected">Rejected</option>
                      </select>
                      <button
                        onClick={handleStatusUpdate}
                        disabled={updating || newStatus === application.status}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {updating ? 'Updating...' : 'Update'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Applicant Profile */}
              <div className="space-y-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Applicant Profile</h3>
                  
                  {error ? (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-sm text-red-600 text-center">{error}</p>
                      <button
                        onClick={fetchApplicantProfile}
                        className="mt-2 w-full px-3 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors duration-200"
                      >
                        Retry Loading Profile
                      </button>
                    </div>
                  ) : applicantProfile ? (
                    <div className="space-y-4">
                      {/* Basic Information */}
                      <div className="bg-white rounded-lg p-4 border border-gray-200">
                        <h4 className="font-medium text-gray-900 mb-3">Basic Information</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Name:</span>
                            <span className="text-sm font-medium text-gray-900">{applicantProfile.fullName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Email:</span>
                            <span className="text-sm font-medium text-gray-900">{applicantProfile.email}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Phone:</span>
                            <span className="text-sm font-medium text-gray-900">{applicantProfile.phone || 'Not provided'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Location:</span>
                            <span className="text-sm font-medium text-gray-900">{applicantProfile.profile?.location || applicantProfile.location || 'Not provided'}</span>
                          </div>
                          {application.expectedSalary && (
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Expected Salary:</span>
                              <span className="text-sm font-medium text-gray-900">{application.expectedSalary}</span>
                            </div>
                          )}
                          {application.availability && (
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Availability:</span>
                              <span className="text-sm font-medium text-gray-900">{application.availability.replace('_', ' ')}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bio */}
                      {(applicantProfile.profile?.bio || applicantProfile.bio) && (
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Bio</h4>
                          <p className="text-sm text-gray-700">{applicantProfile.profile?.bio || applicantProfile.bio}</p>
                        </div>
                      )}

                      {/* Skills */}
                      {(applicantProfile.profile?.skills || applicantProfile.skills) && 
                       (applicantProfile.profile?.skills?.length > 0 || applicantProfile.skills?.length > 0) && (
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Skills</h4>
                          <div className="flex flex-wrap gap-2">
                            {(applicantProfile.profile?.skills || applicantProfile.skills || []).map((skill, index) => (
                              <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Experience */}
                      {(applicantProfile.profile?.experience || applicantProfile.experience) && (
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Experience Level</h4>
                          <p className="text-sm text-gray-700">{applicantProfile.profile?.experience || applicantProfile.experience}</p>
                        </div>
                      )}

                      {/* Education */}
                      {(applicantProfile.profile?.education || applicantProfile.education) && (
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Education</h4>
                          <p className="text-sm text-gray-700">{applicantProfile.profile?.education || applicantProfile.education}</p>
                        </div>
                      )}

                      {/* Work Experience */}
                      {applicantProfile.jobExperience && Array.isArray(applicantProfile.jobExperience) && applicantProfile.jobExperience.length > 0 && (
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Work Experience</h4>
                          <div className="space-y-3">
                            {applicantProfile.jobExperience.map((exp, index) => (
                              <div key={index} className="border-l-2 border-green-500 pl-3">
                                <p className="text-sm font-medium text-gray-900">{exp.jobTitle}</p>
                                <p className="text-xs text-gray-600">{exp.company} • {exp.duration}</p>
                                <p className="text-xs text-gray-700 mt-1">{exp.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Education History */}
                      {applicantProfile.educationHistory && Array.isArray(applicantProfile.educationHistory) && applicantProfile.educationHistory.length > 0 && (
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Education History</h4>
                          <div className="space-y-3">
                            {applicantProfile.educationHistory.map((edu, index) => (
                              <div key={index} className="border-l-2 border-purple-500 pl-3">
                                <p className="text-sm font-medium text-gray-900">{edu.degree}</p>
                                <p className="text-xs text-gray-600">{edu.institution} • {edu.year}</p>
                                {edu.gpa && (
                                  <p className="text-xs text-gray-700">GPA: {edu.gpa}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Projects */}
                      {applicantProfile.projects && Array.isArray(applicantProfile.projects) && applicantProfile.projects.length > 0 && (
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Projects</h4>
                          <div className="space-y-3">
                            {applicantProfile.projects.map((project, index) => (
                              <div key={index} className="border-l-2 border-orange-500 pl-3">
                                <p className="text-sm font-medium text-gray-900">{project.title}</p>
                                <p className="text-xs text-gray-600">{project.technologies}</p>
                                <p className="text-xs text-gray-700 mt-1">{project.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Certifications */}
                      {applicantProfile.certifications && Array.isArray(applicantProfile.certifications) && applicantProfile.certifications.length > 0 && (
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Certifications</h4>
                          <div className="space-y-2">
                            {applicantProfile.certifications.map((cert, index) => (
                              <div key={index} className="flex justify-between items-center">
                                <span className="text-sm text-gray-900">{cert.name}</span>
                                <span className="text-xs text-gray-600">{cert.issuer}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Achievements */}
                      {applicantProfile.achievements && Array.isArray(applicantProfile.achievements) && applicantProfile.achievements.length > 0 && (
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Achievements</h4>
                          <div className="space-y-2">
                            {applicantProfile.achievements.map((achievement, index) => (
                              <div key={index} className="flex items-start space-x-2">
                                <span className="text-yellow-500">🏆</span>
                                <span className="text-sm text-gray-700">{achievement}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Hobbies */}
                      {applicantProfile.hobbies && Array.isArray(applicantProfile.hobbies) && applicantProfile.hobbies.length > 0 && (
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Hobbies & Interests</h4>
                          <div className="flex flex-wrap gap-2">
                            {applicantProfile.hobbies.map((hobby, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                                {hobby}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Social Links */}
                      {(applicantProfile.profile?.linkedin || applicantProfile.profile?.github || 
                        applicantProfile.linkedin || applicantProfile.github) && (
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <h4 className="font-medium text-gray-900 mb-3">Social Links</h4>
                          <div className="space-y-2">
                            {(applicantProfile.profile?.linkedin || applicantProfile.linkedin) && (
                              <div className="flex justify-between">
                                <span className="text-sm text-gray-600">LinkedIn:</span>
                                <a 
                                  href={applicantProfile.profile?.linkedin || applicantProfile.linkedin} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-sm text-blue-600 hover:underline"
                                >
                                  View Profile
                                </a>
                              </div>
                            )}
                            {(applicantProfile.profile?.github || applicantProfile.github) && (
                              <div className="flex justify-between">
                                <span className="text-sm text-gray-600">GitHub:</span>
                                <a 
                                  href={applicantProfile.profile?.github || applicantProfile.github} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-sm text-blue-600 hover:underline"
                                >
                                  View Profile
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <p className="text-sm text-gray-500 text-center">Profile information not available</p>
                      <button
                        onClick={fetchApplicantProfile}
                        className="mt-2 w-full px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors duration-200"
                      >
                        Load Profile
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetailModal; 