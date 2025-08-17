import React, { useState } from 'react';
import { applyForJob } from '../services/jobSeekerService';

const JobDetailModal = ({ job, isOpen, onClose, onApplicationSubmitted }) => {
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    expectedSalary: '',
    availability: 'immediate',
    resume: null
  });
  const [message, setMessage] = useState('');

  const handleApply = async () => {
    // Validate form data
    if (!applicationData.coverLetter.trim()) {
      setMessage('❌ Please provide a cover letter');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    if (!applicationData.expectedSalary.trim()) {
      setMessage('❌ Please provide expected salary');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    setIsApplying(true);
    setMessage('');

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('coverLetter', applicationData.coverLetter);
      formData.append('expectedSalary', applicationData.expectedSalary);
      formData.append('availability', applicationData.availability);
      
      if (applicationData.resume) {
        formData.append('resume', applicationData.resume);
      }

      const response = await applyForJob(job.id, formData);
      
      if (response.success) {
        setMessage('🎉 Application submitted successfully! Your application has been sent to the employer. You will be notified of any updates.');
        setShowApplicationForm(false);
        setApplicationData({ coverLetter: '', expectedSalary: '', availability: 'immediate', resume: null });
        
        // Notify parent component
        if (onApplicationSubmitted) {
          onApplicationSubmitted();
        }
        
        // Show success message for longer
        setTimeout(() => setMessage(''), 5000);
      } else {
        setMessage(`❌ ${response.message || 'Failed to submit application'}`);
        setTimeout(() => setMessage(''), 5000);
      }
    } catch (error) {
      console.error('Error applying for job:', error);
      setMessage('❌ Error submitting application. Please try again.');
      setTimeout(() => setMessage(''), 5000);
    } finally {
      setIsApplying(false);
    }
  };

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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-4 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Job Details</h2>
            <button
              onClick={onClose}
              className="text-white hover:text-blue-200 transition duration-200"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Job Details Content */}
        <div className="p-6">
          {message && (
            <div className={`mb-6 p-4 rounded-md text-sm ${
              message.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              {message}
            </div>
          )}

          {/* Job Header */}
          <div className="border-b border-gray-200 pb-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title || 'Untitled Position'}</h1>
            <p className="text-xl text-gray-600 font-medium mb-4">{job.company || 'Company not specified'}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">📍</span>
                <span className="text-gray-700">{job.location || 'Location not specified'}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">⏰</span>
                <span className="text-gray-700">{job.jobType || 'Job type not specified'}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">💰</span>
                <span className="text-gray-700">{job.salary || 'Salary not specified'}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">📊</span>
                <span className="text-gray-700">{job.experienceLevel || 'Experience not specified'}</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {job.status && (
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(job.status)}`}>
                  {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                </span>
              )}
              <span className="text-sm text-gray-500">
                Posted {job.createdAt ? getTimeAgo(job.createdAt) : 'Recently'}
              </span>
              {job.applications && (
                <span className="text-sm text-gray-500">
                  • {job.applications.length} application{job.applications.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>

          {/* Job Description */}
          {job.description && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Job Description</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 whitespace-pre-wrap">{job.description}</p>
              </div>
            </div>
          )}

          {/* Requirements */}
          {job.requirements && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                {Array.isArray(job.requirements) ? (
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {job.requirements.map((req, index) => (
                      <li key={index}>{req}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-700 whitespace-pre-wrap">{job.requirements}</p>
                )}
              </div>
            </div>
          )}

          {/* Responsibilities */}
          {job.responsibilities && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Responsibilities</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                {Array.isArray(job.responsibilities) ? (
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {job.responsibilities.map((resp, index) => (
                      <li key={index}>{resp}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-700 whitespace-pre-wrap">{job.responsibilities}</p>
                )}
              </div>
            </div>
          )}

          {/* Benefits */}
          {job.benefits && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Benefits</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                {Array.isArray(job.benefits) ? (
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {job.benefits.map((benefit, index) => (
                      <li key={index}>{benefit}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-700 whitespace-pre-wrap">{job.benefits}</p>
                )}
              </div>
            </div>
          )}

          {/* Additional Information */}
          {job.additionalInfo && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Additional Information</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 whitespace-pre-wrap">{job.additionalInfo}</p>
              </div>
            </div>
          )}

          {/* Apply Button */}
          <div className="flex justify-center pt-6 border-t border-gray-200">
            {(!job.status || job.status === 'active') ? (
              <button
                onClick={() => setShowApplicationForm(true)}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-semibold text-lg"
              >
                Apply for This Position
              </button>
            ) : (
              <span className="px-8 py-3 bg-gray-300 text-gray-600 rounded-lg font-semibold text-lg cursor-not-allowed">
                {job.status === 'paused' ? 'Position Paused' : 'Position Closed'}
              </span>
            )}
          </div>
        </div>

        {/* Application Form Modal */}
        {showApplicationForm && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Apply for {job.title}
                </h3>
                <button
                  onClick={() => setShowApplicationForm(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cover Letter *
                  </label>
                  <textarea
                    value={applicationData.coverLetter}
                    onChange={(e) => setApplicationData({...applicationData, coverLetter: e.target.value})}
                    placeholder="Tell us why you're a great fit for this position..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows="4"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expected Salary *
                  </label>
                  <input
                    type="text"
                    value={applicationData.expectedSalary}
                    onChange={(e) => setApplicationData({...applicationData, expectedSalary: e.target.value})}
                    placeholder="e.g., $50,000 - $60,000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Availability
                  </label>
                  <select
                    value={applicationData.availability}
                    onChange={(e) => setApplicationData({...applicationData, availability: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="immediate">Immediate</option>
                    <option value="2_weeks">2 weeks notice</option>
                    <option value="1_month">1 month notice</option>
                    <option value="flexible">Flexible</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Resume (Optional)
                  </label>
                  <input
                    type="file"
                    onChange={(e) => setApplicationData({...applicationData, resume: e.target.files[0]})}
                    accept=".pdf,.doc,.docx"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">Accepted formats: PDF, DOC, DOCX</p>
                </div>
              </div>
              
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => setShowApplicationForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApply}
                  disabled={isApplying}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50"
                >
                  {isApplying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobDetailModal; 