import React, { useState } from 'react';
import RecommendedJobs from '../components/RecommendedJobs';
import JobSearch from '../components/JobSearch';
import { sendJobRecommendationsEmail } from '../services/emailService';

const JobRecommendations = () => {
  const [activeTab, setActiveTab] = useState('recommendations');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailMessage, setEmailMessage] = useState('');

  const handleSendRecommendationsEmail = async () => {
    try {
      setIsSendingEmail(true);
      setEmailMessage('');
      
      const response = await sendJobRecommendationsEmail(10);
      
      if (response.success) {
        setEmailMessage('✅ Job recommendations email sent successfully! Check your inbox.');
      } else {
        setEmailMessage('❌ Failed to send email. Please try again.');
      }
    } catch (error) {
      console.error('Error sending recommendations email:', error);
      setEmailMessage('❌ Failed to send email. Please check your email configuration.');
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Technology Jobs in Pakistan
          </h1>
          <p className="text-gray-600">
            Discover personalized job recommendations and search through 300+ technology positions
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('recommendations')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'recommendations'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📊 Recommended Jobs
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'search'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🔍 Search Jobs
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="py-8">
        {activeTab === 'recommendations' ? (
          <div className="max-w-7xl mx-auto px-4">
            {/* Email Recommendations Button */}
            <div className="mb-6 bg-white rounded-lg shadow-sm border p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    📧 Get Job Recommendations via Email
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Receive personalized job recommendations directly in your inbox
                  </p>
                </div>
                <button
                  onClick={handleSendRecommendationsEmail}
                  disabled={isSendingEmail}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {isSendingEmail ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>📧</span>
                      <span>Send Recommendations</span>
                    </>
                  )}
                </button>
              </div>
              
              {/* Email Message */}
              {emailMessage && (
                <div className={`mt-3 p-3 rounded-lg text-sm ${
                  emailMessage.includes('✅') 
                    ? 'bg-green-100 text-green-700 border border-green-200' 
                    : 'bg-red-100 text-red-700 border border-red-200'
                }`}>
                  {emailMessage}
                </div>
              )}
            </div>
            
            <RecommendedJobs />
          </div>
        ) : (
          <JobSearch />
        )}
      </div>

      {/* Dataset Info */}
      <div className="bg-blue-50 border-t">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              Powered by Technology Jobs Dataset
            </h3>
            <p className="text-blue-700 mb-4">
              This system uses a comprehensive dataset of 300+ technology jobs across Pakistan, 
              featuring positions in major cities like Karachi, Lahore, Islamabad, and more.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div className="bg-white p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">300+</div>
                <div className="text-blue-800">Total Jobs</div>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">15+</div>
                <div className="text-blue-800">Cities</div>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">50+</div>
                <div className="text-blue-800">Skills</div>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">4</div>
                <div className="text-blue-800">Experience Levels</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobRecommendations; 