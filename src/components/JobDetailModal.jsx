import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { applyForJob } from '../services/jobSeekerService';

const JobDetailModal = ({ job, isOpen, onClose, onApplicationSubmitted }) => {
  const navigate = useNavigate();
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [showSuccessPrompt, setShowSuccessPrompt] = useState(false);
  const [redirectCountdown, setRedirectCountdown] = useState(3);
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    expectedSalary: '',
    availability: 'immediate',
    resume: null
  });
  const [message, setMessage] = useState('');
  const [userApplication, setUserApplication] = useState(null);

  // Get current user ID from localStorage
  const getCurrentUserId = () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      return user?.id;
    } catch (error) {
      return null;
    }
  };

  // Check if user has already applied to this job
  const checkIfAlreadyApplied = () => {
    const currentUserId = getCurrentUserId();
    if (!currentUserId || !job.applications) return null;
    
    return job.applications.find(app => app.applicant === currentUserId);
  };

  // Check for existing application when modal opens
  React.useEffect(() => {
    if (isOpen && job) {
      const existingApplication = checkIfAlreadyApplied();
      setUserApplication(existingApplication);
    }
  }, [isOpen, job]);

  // Cleanup function to clear intervals
  React.useEffect(() => {
    return () => {
      // Clear any existing intervals when component unmounts
      const intervals = window.intervals || [];
      intervals.forEach(clearInterval);
      window.intervals = [];
    };
  }, []);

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
         // Show success prompt with sound effect
         setShowSuccessPrompt(true);
         setShowApplicationForm(false);
         setApplicationData({ coverLetter: '', expectedSalary: '', availability: 'immediate', resume: null });
         
         // Update userApplication state to reflect the new application
         const newApplication = {
           id: Date.now().toString(),
           applicant: getCurrentUserId(),
           coverLetter: applicationData.coverLetter,
           expectedSalary: applicationData.expectedSalary,
           availability: applicationData.availability,
           status: 'pending',
           appliedAt: new Date().toISOString()
         };
         setUserApplication(newApplication);
        
        // Play success sound (if supported)
        try {
          const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
          audio.volume = 0.3;
          audio.play().catch(() => {}); // Ignore if audio fails
        } catch (e) {
          // Ignore audio errors
        }
        
        // Notify parent component
        if (onApplicationSubmitted) {
          onApplicationSubmitted();
        }
        
        // Start countdown and auto redirect after 5 seconds (more time to see the modal)
        setRedirectCountdown(5);
        const countdownInterval = setInterval(() => {
          setRedirectCountdown(prev => {
            if (prev <= 1) {
              clearInterval(countdownInterval);
              // Smooth transition - fade out modal first
              setShowSuccessPrompt(false);
                             setTimeout(() => {
                 onClose();
                 navigate('/job-recommendations'); // Redirect to recommended jobs section
               }, 300); // Wait for fade out animation
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
        
        // Store interval for cleanup
        if (!window.intervals) window.intervals = [];
        window.intervals.push(countdownInterval);
      } else {
        setMessage(`❌ ${response.message || 'Failed to submit application'}`);
        setTimeout(() => setMessage(''), 5000);
      }
    } catch (error) {
      console.error('Error applying for job:', error);
      
      // Enhanced error handling with specific messages
      let errorMessage = '❌ Error submitting application. Please try again.';
      
      if (error.response) {
        // Server responded with error status
        const status = error.response.status;
        const data = error.response.data;
        
        switch (status) {
          case 400:
            errorMessage = `❌ Bad Request: ${data.message || 'Invalid application data. Please check your form.'}`;
            break;
          case 401:
            errorMessage = '❌ Authentication Error: Please log in again to submit your application.';
            break;
          case 403:
            errorMessage = '❌ Access Denied: You are not authorized to apply for this job.';
            break;
          case 404:
            errorMessage = '❌ Job Not Found: This job posting may have been removed or is no longer available.';
            break;
          case 409:
            errorMessage = '❌ Already Applied: You have already submitted an application for this job.';
            break;
          case 413:
            errorMessage = '❌ File Too Large: Your resume file is too large. Please use a smaller file.';
            break;
          case 422:
            errorMessage = `❌ Validation Error: ${data.message || 'Please check your application details.'}`;
            break;
          case 500:
            errorMessage = '❌ Server Error: Our servers are experiencing issues. Please try again later.';
            break;
          default:
            errorMessage = `❌ Application Error: ${data.message || 'Something went wrong. Please try again.'}`;
        }
      } else if (error.request) {
        // Network error
        errorMessage = '❌ Network Error: Unable to connect to the server. Please check your internet connection.';
      } else {
        // Other errors
        errorMessage = `❌ Application Error: ${error.message || 'Something went wrong. Please try again.'}`;
      }
      
      setMessage(errorMessage);
      setTimeout(() => setMessage(''), 8000); // Show error longer for better visibility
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

  const getApplicationStatusColor = (status) => {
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

  const getApplicationStatusMessage = (status) => {
    switch (status) {
      case 'pending': return 'Pending Review';
      case 'under_review': return 'Under Review';
      case 'shortlisted': return 'Shortlisted';
      case 'interview_scheduled': return 'Interview Scheduled';
      case 'hired': return 'Hired';
      case 'rejected': return 'Rejected';
      default: return 'Pending';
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
             <div className={`mb-6 p-4 rounded-lg text-sm border-2 ${
               message.includes('✅') 
                 ? 'bg-green-50 text-green-700 border-green-200' 
                 : 'bg-red-50 text-red-700 border-red-200'
             }`}>
               <div className="flex items-start space-x-3">
                 <div className="flex-shrink-0">
                   {message.includes('✅') ? (
                     <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                     </svg>
                   ) : (
                     <svg className="h-5 w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                     </svg>
                   )}
                 </div>
                 <div className="flex-1">
                   <p className="font-medium">
                     {message.includes('✅') ? 'Success!' : 'Application Error'}
                   </p>
                   <p className="mt-1 text-sm">
                     {message.replace(/^❌\s*/, '').replace(/^✅\s*/, '')}
                   </p>
                   {!message.includes('✅') && (
                     <div className="mt-2 text-xs text-red-600">
                       <p><strong>Possible causes:</strong></p>
                       <ul className="list-disc list-inside mt-1 space-y-1">
                         {message.includes('Authentication') && <li>Your session may have expired</li>}
                         {message.includes('Already Applied') && <li>You may have applied to this job before</li>}
                         {message.includes('Network') && <li>Check your internet connection</li>}
                         {message.includes('File Too Large') && <li>Try uploading a smaller resume file</li>}
                         {message.includes('Server Error') && <li>Our servers are temporarily unavailable</li>}
                         {message.includes('Validation') && <li>Please check all required fields</li>}
                         {!message.includes('Authentication') && !message.includes('Already Applied') && 
                          !message.includes('Network') && !message.includes('File Too Large') && 
                          !message.includes('Server Error') && !message.includes('Validation') && (
                           <li>Please try again or contact support if the problem persists</li>
                         )}
                       </ul>
                     </div>
                   )}
                 </div>
               </div>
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

                     {/* Apply Button / Application Status */}
           <div className="flex justify-center pt-6 border-t border-gray-200">
             {userApplication ? (
               // User has already applied - show application status
               <div className="text-center space-y-4">
                 <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
                   <div className="flex items-center justify-center space-x-3 mb-3">
                     <svg className="h-8 w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                     </svg>
                     <h3 className="text-xl font-bold text-blue-900">Application Submitted!</h3>
                   </div>
                   <p className="text-blue-700 mb-4">
                     You have already applied for this position on{' '}
                     <span className="font-semibold">
                       {userApplication.appliedAt ? new Date(userApplication.appliedAt).toLocaleDateString() : 'Recently'}
                     </span>
                   </p>
                   <div className="flex items-center justify-center space-x-2">
                     <span className={`px-4 py-2 rounded-full text-sm font-medium ${getApplicationStatusColor(userApplication.status)}`}>
                       {getApplicationStatusMessage(userApplication.status)}
                     </span>
                   </div>
                   {userApplication.expectedSalary && (
                     <p className="text-sm text-blue-600 mt-2">
                       Expected Salary: <span className="font-medium">{userApplication.expectedSalary}</span>
                     </p>
                   )}
                   {userApplication.availability && (
                     <p className="text-sm text-blue-600">
                       Availability: <span className="font-medium">{userApplication.availability.replace('_', ' ')}</span>
                     </p>
                   )}
                 </div>
                 <div className="text-sm text-gray-600">
                   <p>You will be notified via email when there are updates to your application.</p>
                 </div>
               </div>
             ) : (!job.status || job.status === 'active') ? (
               // Job is active and user hasn't applied - show apply button
               <button
                 onClick={() => setShowApplicationForm(true)}
                 className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-semibold text-lg"
               >
                 Apply for This Position
               </button>
             ) : (
               // Job is not active - show status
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
                 {message && !message.includes('✅') && (
                   <button
                     onClick={() => {
                       setMessage('');
                       setApplicationData({ coverLetter: '', expectedSalary: '', availability: 'immediate', resume: null });
                     }}
                     className="flex-1 px-4 py-2 border border-orange-300 text-orange-700 rounded-md hover:bg-orange-50 transition-colors duration-200"
                   >
                     Clear & Try Again
                   </button>
                 )}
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

        {/* Success Prompt Modal */}
        {showSuccessPrompt && (
          <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[9999] p-4 animate-fadeIn">
            <div className="bg-white rounded-xl p-8 w-full max-w-md mx-4 text-center shadow-2xl transform transition-all duration-300 animate-scaleIn border-4 border-green-200">
              <div className="mb-6">
                {/* Animated Success Icon */}
                <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-gradient-to-r from-green-400 to-green-600 mb-6 animate-bounce">
                  <svg className="h-10 w-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                
                {/* Success Title with Animation */}
                <h3 className="text-2xl font-bold text-gray-900 mb-3 animate-fadeInUp">
                  🎉 Application Submitted Successfully!
                </h3>
                
                {/* Success Message */}
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Your application for <strong className="text-blue-600">{job.title}</strong> has been sent to the employer. 
                  You will be notified of any updates via email.
                </p>
                
                                 {/* Animated Countdown */}
                 <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-4 mb-6 animate-pulse">
                   <p className="text-sm text-blue-800 font-medium">
                     Redirecting to recommended jobs in 
                     <span className="font-bold text-blue-900 text-lg mx-1">{redirectCountdown}</span> 
                     seconds...
                   </p>
                 </div>
                
                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${((5 - redirectCountdown) / 5) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex space-x-4">
                                 <button
                   onClick={() => {
                     setShowSuccessPrompt(false);
                     setTimeout(() => {
                       onClose();
                       navigate('/job-recommendations');
                     }, 300);
                   }}
                   className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                 >
                   🚀 Go to Recommended Jobs
                 </button>
                <button
                  onClick={() => {
                    setShowSuccessPrompt(false);
                    setTimeout(() => {
                      onClose();
                    }, 300);
                  }}
                  className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-semibold"
                >
                  ✋ Stay Here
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