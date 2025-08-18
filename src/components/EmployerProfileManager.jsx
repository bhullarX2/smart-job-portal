import React, { useState, useEffect } from 'react';

const EmployerProfileManager = ({ user, onProfileUpdated }) => {
  const [profileData, setProfileData] = useState({
    companyInfo: {
      name: user?.companyName || '',
      industry: user?.industry || '',
      size: user?.companySize || '',
      location: user?.location || '',
      website: user?.website || '',
      description: user?.companyDescription || ''
    },
    hiringPreferences: {
      preferredExperience: user?.preferredExperience || [],
      requiredSkills: user?.requiredSkills || [],
      educationLevel: user?.educationLevel || '',
      workStyle: user?.workStyle || 'hybrid'
    },
    brandGuidelines: {
      culture: user?.companyCulture || '',
      values: user?.companyValues || [],
      mission: user?.mission || ''
    }
  });

  const [activeSection, setActiveSection] = useState('companyInfo');
  const [isEditing, setIsEditing] = useState(false);

  const sections = [
    { id: 'companyInfo', name: 'Company Info', icon: '🏢' },
    { id: 'hiringPreferences', name: 'Hiring Preferences', icon: '🎯' },
    { id: 'brandGuidelines', name: 'Brand Guidelines', icon: '🎨' }
  ];

  const handleSave = async () => {
    try {
      const updatedUser = {
        ...user,
        companyName: profileData.companyInfo.name,
        industry: profileData.companyInfo.industry,
        companySize: profileData.companyInfo.size,
        location: profileData.companyInfo.location,
        website: profileData.companyInfo.website,
        companyDescription: profileData.companyInfo.description,
        preferredExperience: profileData.hiringPreferences.preferredExperience,
        requiredSkills: profileData.hiringPreferences.requiredSkills,
        educationLevel: profileData.hiringPreferences.educationLevel,
        workStyle: profileData.hiringPreferences.workStyle,
        companyCulture: profileData.brandGuidelines.culture,
        companyValues: profileData.brandGuidelines.values,
        mission: profileData.brandGuidelines.mission
      };

      if (onProfileUpdated) {
        onProfileUpdated(updatedUser);
      }

      setIsEditing(false);
    } catch (error) {
      console.error('Error saving employer profile:', error);
    }
  };

  const handleInputChange = (section, field, value) => {
    setProfileData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-800 px-6 py-4 text-white rounded-t-lg">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Company Profile Manager</h1>
            <div className="flex space-x-3">
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-white text-purple-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition duration-200 font-medium"
                >
                  Edit Profile
                </button>
              ) : (
                <>
                  <button
                    onClick={handleSave}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition duration-200 font-medium"
                  >
                    Save Profile
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition duration-200 font-medium"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex">
          {/* Sidebar */}
          <div className="w-64 bg-gray-50 p-4">
            <nav className="space-y-2">
              {sections.map(section => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition duration-200 ${
                    activeSection === section.id
                      ? 'bg-purple-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-3">{section.icon}</span>
                  {section.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6">
            {activeSection === 'companyInfo' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Company Name *</label>
                    <input
                      type="text"
                      value={profileData.companyInfo.name}
                      onChange={(e) => handleInputChange('companyInfo', 'name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Enter company name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
                    <select
                      value={profileData.companyInfo.industry}
                      onChange={(e) => handleInputChange('companyInfo', 'industry', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="">Select Industry</option>
                      <option value="technology">Technology</option>
                      <option value="healthcare">Healthcare</option>
                      <option value="finance">Finance</option>
                      <option value="education">Education</option>
                      <option value="retail">Retail</option>
                      <option value="manufacturing">Manufacturing</option>
                      <option value="consulting">Consulting</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Company Size</label>
                    <select
                      value={profileData.companyInfo.size}
                      onChange={(e) => handleInputChange('companyInfo', 'size', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="">Select Size</option>
                      <option value="1-10">1-10 employees</option>
                      <option value="11-50">11-50 employees</option>
                      <option value="51-200">51-200 employees</option>
                      <option value="201-500">201-500 employees</option>
                      <option value="501-1000">501-1000 employees</option>
                      <option value="1000+">1000+ employees</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                    <input
                      type="text"
                      value={profileData.companyInfo.location}
                      onChange={(e) => handleInputChange('companyInfo', 'location', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="City, Country"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
                    <input
                      type="url"
                      value={profileData.companyInfo.website}
                      onChange={(e) => handleInputChange('companyInfo', 'website', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="https://www.company.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company Description</label>
                  <textarea
                    value={profileData.companyInfo.description}
                    onChange={(e) => handleInputChange('companyInfo', 'description', e.target.value)}
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Describe your company, mission, and what makes you unique..."
                  />
                </div>
              </div>
            )}

            {activeSection === 'hiringPreferences' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Education Level Preference</label>
                  <select
                    value={profileData.hiringPreferences.educationLevel}
                    onChange={(e) => handleInputChange('hiringPreferences', 'educationLevel', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Any Education Level</option>
                    <option value="high-school">High School</option>
                    <option value="associate">Associate Degree</option>
                    <option value="bachelor">Bachelor's Degree</option>
                    <option value="master">Master's Degree</option>
                    <option value="phd">PhD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Work Style Preference</label>
                  <select
                    value={profileData.hiringPreferences.workStyle}
                    onChange={(e) => handleInputChange('hiringPreferences', 'workStyle', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>
              </div>
            )}

            {activeSection === 'brandGuidelines' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company Culture</label>
                  <textarea
                    value={profileData.brandGuidelines.culture}
                    onChange={(e) => handleInputChange('brandGuidelines', 'culture', e.target.value)}
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Describe your company culture, work environment, and team dynamics..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mission Statement</label>
                  <textarea
                    value={profileData.brandGuidelines.mission}
                    onChange={(e) => handleInputChange('brandGuidelines', 'mission', e.target.value)}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Your company's mission and vision..."
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployerProfileManager;
