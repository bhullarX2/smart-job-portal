import React, { useState, useCallback, useEffect } from 'react';
import { updateJob } from '../services/employerService';

const JobEditForm = ({ job, onJobUpdated, onCancel }) => {
  const [jobForm, setJobForm] = useState({
    title: '',
    company: '',
    location: '',
    jobType: 'Full-time',
    salary: '',
    experienceLevel: 'Entry Level',
    description: '',
    requirements: []
  });
  const [updatingJob, setUpdatingJob] = useState(false);
  const [message, setMessage] = useState('');
  const [requirementInput, setRequirementInput] = useState('');

  // Initialize form with job data when component mounts or job changes
  useEffect(() => {
    if (job) {
      // Convert requirements string to array if it exists
      const requirementsArray = job.requirements 
        ? job.requirements.split(',').map(req => req.trim()).filter(req => req.length > 0)
        : [];
      
      setJobForm({
        title: job.title || '',
        company: job.company || '',
        location: job.location || '',
        jobType: job.jobType || 'Full-time',
        salary: job.salary || '',
        experienceLevel: job.experienceLevel || 'Entry Level',
        description: job.description || '',
        requirements: requirementsArray
      });
    }
  }, [job]);

  // Handle job form input changes
  const handleJobFormChange = useCallback((e) => {
    const { name, value } = e.target;
    setJobForm(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  // Handle requirements input
  const handleRequirementInputChange = useCallback((e) => {
    setRequirementInput(e.target.value);
  }, []);

  // Add requirement when Enter is pressed
  const handleRequirementKeyPress = useCallback((e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const trimmedRequirement = requirementInput.trim();
      
      if (trimmedRequirement && !jobForm.requirements.includes(trimmedRequirement)) {
        setJobForm(prev => ({
          ...prev,
          requirements: [...prev.requirements, trimmedRequirement]
        }));
        setRequirementInput('');
      }
    }
  }, [requirementInput, jobForm.requirements]);

  // Remove requirement
  const removeRequirement = useCallback((indexToRemove) => {
    setJobForm(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, index) => index !== indexToRemove)
    }));
  }, []);

  // Handle job updating
  const handleUpdateJob = useCallback(async (e) => {
    e.preventDefault();
    
    if (!jobForm.title || !jobForm.company || !jobForm.description) {
      setMessage('Please fill in all required fields (Title, Company, and Description)');
      setTimeout(() => setMessage(''), 5000);
      return;
    }

    setUpdatingJob(true);
    setMessage('');
    
    try {
      // Convert requirements array to string for backend compatibility
      const jobDataToSend = {
        ...jobForm,
        requirements: jobForm.requirements.join(', ')
      };

      const response = await updateJob(job.id, jobDataToSend);
      
      if (response.success) {
        setMessage('Job updated successfully!');
        setTimeout(() => setMessage(''), 5000);
        
        // Notify parent component
        onJobUpdated();
      } else {
        setMessage('Failed to update job. Please try again.');
        setTimeout(() => setMessage(''), 5000);
      }
    } catch (error) {
      console.error('Error updating job:', error);
      setMessage('Error updating job. Please try again.');
      setTimeout(() => setMessage(''), 5000);
    } finally {
      setUpdatingJob(false);
    }
  }, [jobForm, job, onJobUpdated]);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-900">Edit Job</h3>
        {onCancel && (
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        )}
      </div>
      
      {message && (
        <div className={`mb-4 p-3 rounded-md ${
          message.includes('successfully') 
            ? 'text-green-600 bg-green-50' 
            : 'text-red-600 bg-red-50'
        }`}>
          {message}
        </div>
      )}
      
      <form onSubmit={handleUpdateJob} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Job Title *</label>
            <input
              type="text"
              name="title"
              value={jobForm.title}
              onChange={handleJobFormChange}
              placeholder="e.g., Senior Software Developer"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company *</label>
            <input
              type="text"
              name="company"
              value={jobForm.company}
              onChange={handleJobFormChange}
              placeholder="Company name"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <input
              type="text"
              name="location"
              value={jobForm.location}
              onChange={handleJobFormChange}
              placeholder="e.g., San Francisco, CA or Remote"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
            <select 
              name="jobType"
              value={jobForm.jobType}
              onChange={handleJobFormChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Freelance">Freelance</option>
              <option value="Internship">Internship</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Salary Range</label>
            <input
              type="text"
              name="salary"
              value={jobForm.salary}
              onChange={handleJobFormChange}
              placeholder="e.g., $80k - $120k"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level</label>
            <select 
              name="experienceLevel"
              value={jobForm.experienceLevel}
              onChange={handleJobFormChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="Entry Level">Entry Level</option>
              <option value="Mid Level">Mid Level</option>
              <option value="Senior Level">Senior Level</option>
              <option value="Executive">Executive</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Job Description *</label>
          <textarea
            name="description"
            value={jobForm.description}
            onChange={handleJobFormChange}
            rows="4"
            placeholder="Describe the role, responsibilities, and requirements..."
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            required
          ></textarea>
        </div>
        
        {/* Enhanced Requirements Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Requirements</label>
          <div className="border border-gray-300 rounded-md focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-transparent">
            {/* Requirements Tags */}
            {jobForm.requirements.length > 0 && (
              <div className="flex flex-wrap gap-2 p-3 border-b border-gray-200">
                {jobForm.requirements.map((requirement, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-1 bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium"
                  >
                    <span>{requirement}</span>
                    <button
                      type="button"
                      onClick={() => removeRequirement(index)}
                      className="ml-1 text-purple-600 hover:text-purple-800 focus:outline-none"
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
              placeholder={jobForm.requirements.length === 0 ? "Type a requirement and press Enter (e.g., AI, ML, Data science, 2 year experience)..." : "Add another requirement..."}
              className="w-full px-4 py-3 border-0 focus:outline-none focus:ring-0 text-sm"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Press Enter to add each requirement. Click the × to remove a requirement.
          </p>
        </div>
        
        <div className="flex justify-end space-x-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors duration-200 font-medium"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={updatingJob}
            className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {updatingJob ? (
              <>
                <span className="animate-spin">🔄</span>
                <span>Updating Job...</span>
              </>
            ) : (
              <span>Update Job</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default JobEditForm; 