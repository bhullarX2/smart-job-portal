import React, { useState, useEffect } from 'react';

const Profile = ({ user, onProfileUpdated }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // Profile form state
  const [profileData, setProfileData] = useState({
    personalInfo: {
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      location: user?.location || '',
      bio: user?.bio || '',
      profileImage: user?.profileImage || ''
    },
    education: user?.education || [],
    skills: user?.skills || [],
    experience: user?.experience || [],
    achievements: user?.achievements || [],
    hobbies: user?.hobbies || []
  });

  // New item states
  const [newEducation, setNewEducation] = useState({
    degreeName: '',
    field: '',
    instituteName: '',
    admissionYear: '',
    passingYear: '',
    totalMarks: '',
    obtainedMarks: '',
    currentlyStudied: false,
    resultCard: null
  });

  const [newSkill, setNewSkill] = useState({
    name: '',
    level: 'Beginner'
  });

  const [newExperience, setNewExperience] = useState({
    jobTitle: '',
    companyName: '',
    location: '',
    jobType: 'Full-time',
    experience: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    certification: null
  });

  const [newAchievement, setNewAchievement] = useState({
    title: '',
    description: '',
    date: '',
    certificate: null
  });

  const [newHobby, setNewHobby] = useState({
    name: '',
    description: ''
  });

  const [showEducationForm, setShowEducationForm] = useState(false);
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [showExperienceForm, setShowExperienceForm] = useState(false);
  const [showAchievementForm, setShowAchievementForm] = useState(false);
  const [showHobbyForm, setShowHobbyForm] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        personalInfo: {
          fullName: user.fullName || '',
          email: user.email || '',
          phone: user.phone || '',
          location: user.location || '',
          bio: user.bio || '',
          profileImage: user.profileImage || ''
        },
        education: user.education || [],
        skills: user.skills || [],
        experience: user.experience || [],
        achievements: user.achievements || [],
        hobbies: user.hobbies || []
      });
    }
  }, [user]);

  // Reset editing state when user data changes
  useEffect(() => {
    if (user && !isEditing) {
      setIsEditing(false);
    }
  }, [user, isEditing]);

  const handlePersonalInfoChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value
      }
    }));
  };

  const handleProfileImageUpload = (file) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileData(prev => ({
          ...prev,
          personalInfo: {
            ...prev.personalInfo,
            profileImage: e.target.result
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      // Here you would typically make an API call to update the profile
      // For now, we'll simulate the update
      console.log('Saving profile:', profileData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMessage('✅ Profile updated successfully!');
      setIsEditing(false);
      
      // Call the callback to update parent component
      if (onProfileUpdated) {
        onProfileUpdated(profileData);
      }
      
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage('❌ Failed to update profile. Please try again.');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const addEducation = () => {
    if (newEducation.degreeName && newEducation.instituteName) {
      setProfileData(prev => ({
        ...prev,
        education: [...prev.education, { ...newEducation, id: Date.now() }]
      }));
      setNewEducation({
        degreeName: '',
        field: '',
        instituteName: '',
        admissionYear: '',
        passingYear: '',
        totalMarks: '',
        obtainedMarks: '',
        currentlyStudied: false,
        resultCard: null
      });
      setShowEducationForm(false);
    }
  };

  const removeEducation = (id) => {
    setProfileData(prev => ({
      ...prev,
      education: prev.education.filter(edu => edu.id !== id)
    }));
  };

  const addSkill = () => {
    if (newSkill.name) {
      setProfileData(prev => ({
        ...prev,
        skills: [...prev.skills, { ...newSkill, id: Date.now() }]
      }));
      setNewSkill({ name: '', level: 'Beginner' });
      setShowSkillForm(false);
    }
  };

  const removeSkill = (id) => {
    setProfileData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill.id !== id)
    }));
  };

  const addExperience = () => {
    if (newExperience.jobTitle && newExperience.companyName) {
      setProfileData(prev => ({
        ...prev,
        experience: [...prev.experience, { ...newExperience, id: Date.now() }]
      }));
      setNewExperience({
        jobTitle: '',
        companyName: '',
        location: '',
        jobType: 'Full-time',
        experience: '',
        startDate: '',
        endDate: '',
        isCurrent: false,
        certification: null
      });
      setShowExperienceForm(false);
    }
  };

  const removeExperience = (id) => {
    setProfileData(prev => ({
      ...prev,
      experience: prev.experience.filter(exp => exp.id !== id)
    }));
  };

  const addAchievement = () => {
    if (newAchievement.title) {
      setProfileData(prev => ({
        ...prev,
        achievements: [...prev.achievements, { ...newAchievement, id: Date.now() }]
      }));
      setNewAchievement({ title: '', description: '', date: '', certificate: null });
      setShowAchievementForm(false);
    }
  };

  const removeAchievement = (id) => {
    setProfileData(prev => ({
      ...prev,
      achievements: prev.achievements.filter(achievement => achievement.id !== id)
    }));
  };

  const addHobby = () => {
    if (newHobby.name) {
      setProfileData(prev => ({
        ...prev,
        hobbies: [...prev.hobbies, { ...newHobby, id: Date.now() }]
      }));
      setNewHobby({ name: '', description: '' });
      setShowHobbyForm(false);
    }
  };

  const removeHobby = (id) => {
    setProfileData(prev => ({
      ...prev,
      hobbies: prev.hobbies.filter(hobby => hobby.id !== id)
    }));
  };

  const getSkillLevelColor = (level) => {
    switch (level) {
      case 'Expert': return 'bg-red-100 text-red-800';
      case 'Advanced': return 'bg-orange-100 text-orange-800';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'Beginner': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Profile</h2>
        <div className="flex space-x-3">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 font-medium"
            >
              Build CV
            </button>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors duration-200 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={loading}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200 font-medium disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className={`p-4 rounded-md ${
          message.includes('✅') 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      {/* Personal Information */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h3>
        
        {/* Profile Image */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Profile Image</label>
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
              {profileData.personalInfo.profileImage ? (
                <img 
                  src={profileData.personalInfo.profileImage} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-gray-400 text-2xl">👤</span>
              )}
            </div>
            {isEditing && (
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleProfileImageUpload(e.target.files[0])}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <p className="text-xs text-gray-500 mt-1">Upload a profile picture (JPG, PNG)</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            {isEditing ? (
              <input
                type="text"
                value={profileData.personalInfo.fullName}
                onChange={(e) => handlePersonalInfoChange('fullName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-gray-900">{profileData.personalInfo.fullName || 'Not provided'}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            {isEditing ? (
              <input
                type="email"
                value={profileData.personalInfo.email}
                onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-gray-900">{profileData.personalInfo.email || 'Not provided'}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
            {isEditing ? (
              <input
                type="tel"
                value={profileData.personalInfo.phone}
                onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-gray-900">{profileData.personalInfo.phone || 'Not provided'}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            {isEditing ? (
              <input
                type="text"
                value={profileData.personalInfo.location}
                onChange={(e) => handlePersonalInfoChange('location', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-gray-900">{profileData.personalInfo.location || 'Not provided'}</p>
            )}
          </div>
        </div>
        
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Bio Summary</label>
          {isEditing ? (
            <textarea
              value={profileData.personalInfo.bio}
              onChange={(e) => handlePersonalInfoChange('bio', e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Tell us about yourself..."
            />
          ) : (
            <p className="text-gray-900">{profileData.personalInfo.bio || 'No bio provided'}</p>
          )}
        </div>
      </div>

      {/* Education Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Education</h3>
          {isEditing && (
            <button
              onClick={() => setShowEducationForm(true)}
              className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm"
            >
              Add Education
            </button>
          )}
        </div>

        {showEducationForm && isEditing && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-3">Add New Education</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Degree Name"
                value={newEducation.degreeName}
                onChange={(e) => setNewEducation(prev => ({ ...prev, degreeName: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Field of Study"
                value={newEducation.field}
                onChange={(e) => setNewEducation(prev => ({ ...prev, field: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Institute Name"
                value={newEducation.instituteName}
                onChange={(e) => setNewEducation(prev => ({ ...prev, instituteName: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Total Marks"
                value={newEducation.totalMarks}
                onChange={(e) => setNewEducation(prev => ({ ...prev, totalMarks: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Obtained Marks"
                value={newEducation.obtainedMarks}
                onChange={(e) => setNewEducation(prev => ({ ...prev, obtainedMarks: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Admission Year"
                value={newEducation.admissionYear}
                onChange={(e) => setNewEducation(prev => ({ ...prev, admissionYear: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Passing Year"
                value={newEducation.passingYear}
                onChange={(e) => setNewEducation(prev => ({ ...prev, passingYear: e.target.value }))}
                disabled={newEducation.currentlyStudied}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              />
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="currentlyStudied"
                  checked={newEducation.currentlyStudied}
                  onChange={(e) => setNewEducation(prev => ({ ...prev, currentlyStudied: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="currentlyStudied" className="ml-2 text-sm text-gray-700">
                  Currently studying
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Result Card (Optional)</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setNewEducation(prev => ({ ...prev, resultCard: e.target.files[0] }))}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-3">
              <button
                onClick={addEducation}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200"
              >
                Add
              </button>
              <button
                onClick={() => setShowEducationForm(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {profileData.education && Array.isArray(profileData.education) && profileData.education.length > 0 ? (
            profileData.education.map((edu) => (
              <div key={edu.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{edu.degreeName}</h4>
                    <p className="text-gray-600">{edu.field}</p>
                    <p className="text-gray-600">{edu.instituteName}</p>
                    <p className="text-sm text-gray-500">
                      {edu.admissionYear} - {edu.currentlyStudied ? 'Present' : edu.passingYear}
                      {edu.totalMarks && edu.obtainedMarks && ` • ${edu.obtainedMarks}/${edu.totalMarks} marks`}
                    </p>
                    {edu.resultCard && (
                      <p className="text-xs text-blue-600 mt-1">📎 Result card uploaded</p>
                    )}
                  </div>
                  {isEditing && (
                    <button
                      onClick={() => removeEducation(edu.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No education information added yet</p>
          )}
        </div>
      </div>

      {/* Skills Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Skills</h3>
          {isEditing && (
            <button
              onClick={() => setShowSkillForm(true)}
              className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm"
            >
              Add Skill
            </button>
          )}
        </div>

        {showSkillForm && isEditing && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-3">Add New Skill</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Skill Name"
                value={newSkill.name}
                onChange={(e) => setNewSkill(prev => ({ ...prev, name: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={newSkill.level}
                onChange={(e) => setNewSkill(prev => ({ ...prev, level: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
            </div>
            <div className="flex space-x-3 mt-3">
              <button
                onClick={addSkill}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200"
              >
                Add
              </button>
              <button
                onClick={() => setShowSkillForm(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {profileData.skills && Array.isArray(profileData.skills) && profileData.skills.length > 0 ? (
            profileData.skills.map((skill) => (
              <div key={skill.id} className="flex items-center space-x-2 bg-gray-100 rounded-full px-3 py-1">
                <span className="text-sm font-medium text-gray-900">{skill.name}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${getSkillLevelColor(skill.level)}`}>
                  {skill.level}
                </span>
                {isEditing && (
                  <button
                    onClick={() => removeSkill(skill.id)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    ×
                  </button>
                )}
              </div>
            ))
          ) : (
            <p className="text-gray-500">No skills added yet</p>
          )}
        </div>
      </div>

      {/* Job Experience Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Job Experience</h3>
          {isEditing && (
            <button
              onClick={() => setShowExperienceForm(true)}
              className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm"
            >
              Add Experience
            </button>
          )}
        </div>

        {showExperienceForm && isEditing && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-3">Add New Experience</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Job Title"
                value={newExperience.jobTitle}
                onChange={(e) => setNewExperience(prev => ({ ...prev, jobTitle: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Company Name"
                value={newExperience.companyName}
                onChange={(e) => setNewExperience(prev => ({ ...prev, companyName: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Location"
                value={newExperience.location}
                onChange={(e) => setNewExperience(prev => ({ ...prev, location: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={newExperience.jobType}
                onChange={(e) => setNewExperience(prev => ({ ...prev, jobType: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
                <option value="Freelance">Freelance</option>
              </select>
              <input
                type="text"
                placeholder="Experience (e.g., 2 years)"
                value={newExperience.experience}
                onChange={(e) => setNewExperience(prev => ({ ...prev, experience: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Start Date (e.g., Jan 2023)"
                value={newExperience.startDate}
                onChange={(e) => setNewExperience(prev => ({ ...prev, startDate: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="End Date (e.g., Dec 2024)"
                value={newExperience.endDate}
                onChange={(e) => setNewExperience(prev => ({ ...prev, endDate: e.target.value }))}
                disabled={newExperience.isCurrent}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Certification (Optional)</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setNewExperience(prev => ({ ...prev, certification: e.target.files[0] }))}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isCurrent"
                  checked={newExperience.isCurrent}
                  onChange={(e) => setNewExperience(prev => ({ ...prev, isCurrent: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="isCurrent" className="ml-2 text-sm text-gray-700">
                  Currently working here
                </label>
              </div>
            </div>
            <div className="flex space-x-3 mt-3">
              <button
                onClick={addExperience}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200"
              >
                Add
              </button>
              <button
                onClick={() => setShowExperienceForm(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {profileData.experience && Array.isArray(profileData.experience) && profileData.experience.length > 0 ? (
            profileData.experience.map((exp) => (
              <div key={exp.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{exp.jobTitle}</h4>
                    <p className="text-gray-600">{exp.companyName}</p>
                    <p className="text-gray-600">{exp.location}</p>
                    <p className="text-sm text-gray-500">
                      {exp.jobType} • {exp.experience}
                    </p>
                    <p className="text-sm text-gray-500">
                      {exp.startDate} - {exp.isCurrent ? 'Present' : exp.endDate}
                    </p>
                    {exp.certification && (
                      <p className="text-xs text-blue-600 mt-1">📎 Certification uploaded</p>
                    )}
                  </div>
                  {isEditing && (
                    <button
                      onClick={() => removeExperience(exp.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No job experience added yet</p>
          )}
        </div>
      </div>

      {/* Achievements Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Achievements</h3>
          {isEditing && (
            <button
              onClick={() => setShowAchievementForm(true)}
              className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm"
            >
              Add Achievement
            </button>
          )}
        </div>

        {showAchievementForm && isEditing && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-3">Add New Achievement</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Achievement Title"
                value={newAchievement.title}
                onChange={(e) => setNewAchievement(prev => ({ ...prev, title: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Date (e.g., 2023)"
                value={newAchievement.date}
                onChange={(e) => setNewAchievement(prev => ({ ...prev, date: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="md:col-span-2">
                <textarea
                  placeholder="Description of the achievement..."
                  value={newAchievement.description}
                  onChange={(e) => setNewAchievement(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Certificate (Optional)</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setNewAchievement(prev => ({ ...prev, certificate: e.target.files[0] }))}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-3">
              <button
                onClick={addAchievement}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200"
              >
                Add
              </button>
              <button
                onClick={() => setShowAchievementForm(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {profileData.achievements && Array.isArray(profileData.achievements) && profileData.achievements.length > 0 ? (
            profileData.achievements.map((achievement) => (
              <div key={achievement.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{achievement.title}</h4>
                    <p className="text-gray-600">{achievement.description}</p>
                    <p className="text-sm text-gray-500">{achievement.date}</p>
                    {achievement.certificate && (
                      <p className="text-xs text-blue-600 mt-1">📎 Certificate uploaded</p>
                    )}
                  </div>
                  {isEditing && (
                    <button
                      onClick={() => removeAchievement(achievement.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No achievements added yet</p>
          )}
        </div>
      </div>

      {/* Hobbies Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Hobbies & Interests</h3>
          {isEditing && (
            <button
              onClick={() => setShowHobbyForm(true)}
              className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm"
            >
              Add Hobby
            </button>
          )}
        </div>

        {showHobbyForm && isEditing && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-3">Add New Hobby</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Hobby Name"
                value={newHobby.name}
                onChange={(e) => setNewHobby(prev => ({ ...prev, name: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="md:col-span-2">
                <textarea
                  placeholder="Description of your hobby..."
                  value={newHobby.description}
                  onChange={(e) => setNewHobby(prev => ({ ...prev, description: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-3">
              <button
                onClick={addHobby}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200"
              >
                Add
              </button>
              <button
                onClick={() => setShowHobbyForm(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {profileData.hobbies && Array.isArray(profileData.hobbies) && profileData.hobbies.length > 0 ? (
            profileData.hobbies.map((hobby) => (
              <div key={hobby.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{hobby.name}</h4>
                    <p className="text-gray-600">{hobby.description}</p>
                  </div>
                  {isEditing && (
                    <button
                      onClick={() => removeHobby(hobby.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">No hobbies added yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile; 