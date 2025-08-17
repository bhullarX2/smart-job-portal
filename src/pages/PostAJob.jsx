import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const PostAJob = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    jobTitle: '',
    companyName: '',
    location: '',
    salary: '',
    jobType: '',
    description: '',
    requirements: [],
    deadline: '',
  });
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [requirementInput, setRequirementInput] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        
        // Check if user is an employer
        if (parsedUser.role !== 'employer') {
          navigate('/dashboard');
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
        navigate('/login');
      }
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (message) setMessage('');
  };

  // Handle requirements input
  const handleRequirementInputChange = (e) => {
    setRequirementInput(e.target.value);
  };

  // Add requirement when Enter is pressed
  const handleRequirementKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const trimmedRequirement = requirementInput.trim();
      
      if (trimmedRequirement && !formData.requirements.includes(trimmedRequirement)) {
        setFormData(prev => ({
          ...prev,
          requirements: [...prev.requirements, trimmedRequirement]
        }));
        setRequirementInput('');
      }
    }
  };

  // Remove requirement
  const removeRequirement = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    try {
      // Validate required fields
      if (!formData.jobTitle.trim() || !formData.companyName.trim() || !formData.location.trim()) {
        setMessage('❌ Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      // Prepare job data
      const jobData = {
        title: formData.jobTitle,
        company: formData.companyName,
        location: formData.location,
        salary: formData.salary,
        jobType: formData.jobType,
        description: formData.description,
        requirements: formData.requirements.join(', '),
        experienceLevel: 'Not specified',
        educationRequirements: 'Not specified',
        industry: 'Technology',
        requiredSkills: formData.requirements
      };

      // Get auth token
      const token = localStorage.getItem('token');
      if (!token) {
        setMessage('❌ Authentication required. Please login again.');
        setIsLoading(false);
        return;
      }

      // Send job data to backend
      const response = await fetch('http://localhost:5001/api/v1/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(jobData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage('✅ Job posted successfully! Redirecting to dashboard...');
        // Reset form
        setFormData({
          jobTitle: '',
          companyName: '',
          location: '',
          salary: '',
          jobType: '',
          description: '',
          requirements: [],
          deadline: '',
        });
        setRequirementInput('');
        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        setMessage(`❌ ${data.message || 'Failed to post job. Please try again.'}`);
      }
    } catch (error) {
      console.error('Error posting job:', error);
      setMessage('❌ Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Function to navigate to company page (currently unused)
  // const goToCompanyPage = () => {
  //   navigate('/add-company');
  // };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
            <div className="mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
              <p className="text-gray-600 mb-6">Please sign in as an employer to post jobs</p>
            </div>
            <div className="space-y-4">
              <Link to="/login" className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-200 font-semibold block">
                Sign In
              </Link>
              <Link to="/signup" className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition duration-200 font-semibold block">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (user.role !== 'employer') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-xl shadow-2xl p-8 text-center">
            <div className="mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
              <p className="text-gray-600 mb-6">Only employers can post jobs. Please switch to employer account.</p>
            </div>
            <div className="space-y-4">
              <Link to="/dashboard" className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-200 font-semibold block">
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Post a New Job</h1>
            <p className="text-gray-600">Fill out the form below to post a new job opportunity</p>
          </div>

          {message && (
            <div className={`mb-6 p-4 rounded-lg ${
              message.includes('✅') 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
                <input type="text" name="jobTitle" required value={formData.jobTitle} onChange={handleChange} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 border-gray-300" placeholder="e.g. Frontend Developer" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
                <input type="text" name="companyName" required value={formData.companyName} onChange={handleChange} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 border-gray-300" placeholder="e.g. Google" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                <input type="text" name="location" required value={formData.location} onChange={handleChange} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 border-gray-300" placeholder="e.g. Remote, New York" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                <input type="text" name="salary" value={formData.salary} onChange={handleChange} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 border-gray-300" placeholder="e.g. $60,000/year" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Type *</label>
                <select name="jobType" required value={formData.jobType} onChange={handleChange} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 border-gray-300">
                  <option value="">Select</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Application Deadline</label>
                <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 border-gray-300" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Job Description *</label>
              <textarea name="description" rows="4" required value={formData.description} onChange={handleChange} className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 border-gray-300" placeholder="Describe the role and responsibilities..."></textarea>
            </div>
            
            {/* Enhanced Requirements Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Requirements *</label>
              <div className="border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent">
                {/* Requirements Tags */}
                {formData.requirements.length > 0 && (
                  <div className="flex flex-wrap gap-2 p-3 border-b border-gray-200">
                    {formData.requirements.map((requirement, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
                      >
                        <span>{requirement}</span>
                        <button
                          type="button"
                          onClick={() => removeRequirement(index)}
                          className="ml-1 text-blue-600 hover:text-blue-800 focus:outline-none"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Requirements Input */}
                <input
                  type="text"
                  value={requirementInput}
                  onChange={handleRequirementInputChange}
                  onKeyPress={handleRequirementKeyPress}
                  placeholder={formData.requirements.length === 0 ? "Type a requirement and press Enter (e.g., AI, ML, Data science, 2 year experience)..." : "Add another requirement..."}
                  className="w-full px-4 py-3 border-0 focus:outline-none focus:ring-0 text-sm"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Press Enter to add each requirement. Click the × to remove a requirement.
              </p>
            </div>
            
            <button type="submit" disabled={isLoading} className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
              {isLoading ? 'Posting Job...' : 'Post Job'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PostAJob;
