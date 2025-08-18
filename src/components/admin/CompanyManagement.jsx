import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllCompanies, createCompany, deleteCompany } from '../../services/adminService';
import NotificationModal from './NotificationModal';

const CompanyManagement = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState({
    isOpen: false,
    type: 'info',
    title: '',
    message: '',
    onConfirm: null,
    onCancel: null
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCompany, setNewCompany] = useState({
    name: '',
    industry: '',
    location: '',
    website: '',
    description: '',
    size: 'small'
  });

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const response = await getAllCompanies();
      if (response.success) {
        setCompanies(response.data);
        if (response.data.length > 0) {
          setNotification({
            isOpen: true,
            type: 'success',
            title: 'Companies Loaded',
            message: `Successfully loaded ${response.data.length} companies.`,
            onConfirm: () => setNotification({ ...notification, isOpen: false }),
            onCancel: null
          });
        }
      } else {
        setError('Failed to fetch companies');
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
      setError('Error loading companies');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      const response = await createCompany(newCompany);
      if (response.success) {
        setShowCreateModal(false);
        setNewCompany({
          name: '',
          industry: '',
          location: '',
          website: '',
          description: '',
          size: 'small'
        });
        setNotification({
          isOpen: true,
          type: 'success',
          title: 'Company Created',
          message: `${newCompany.name} has been successfully created.`,
          onConfirm: () => {
            setNotification({ ...notification, isOpen: false });
            fetchCompanies(); // Refresh the list
          },
          onCancel: null
        });
      } else {
        setNotification({
          isOpen: true,
          type: 'error',
          title: 'Creation Failed',
          message: 'Failed to create company. Please try again.',
          onConfirm: () => setNotification({ ...notification, isOpen: false }),
          onCancel: null
        });
      }
    } catch (error) {
      console.error('Error creating company:', error);
      setNotification({
        isOpen: true,
        type: 'error',
        title: 'Error',
        message: 'An error occurred while creating the company. Please try again.',
        onConfirm: () => setNotification({ ...notification, isOpen: false }),
        onCancel: null
      });
    }
  };

  const handleDeleteCompany = async (companyId) => {
    const company = companies.find(c => c.id === companyId);
    setNotification({
      isOpen: true,
      type: 'confirmation',
      title: 'Delete Company',
      message: `Are you sure you want to delete "${company?.name || 'this company'}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          const response = await deleteCompany(companyId);
          if (response.success) {
            setNotification({
              isOpen: true,
              type: 'success',
              title: 'Company Deleted',
              message: `${company?.name || 'Company'} has been successfully deleted.`,
              onConfirm: () => {
                setNotification({ ...notification, isOpen: false });
                fetchCompanies(); // Refresh the list
              },
              onCancel: null
            });
          } else {
            setNotification({
              isOpen: true,
              type: 'error',
              title: 'Delete Failed',
              message: 'Failed to delete company. Please try again.',
              onConfirm: () => setNotification({ ...notification, isOpen: false }),
              onCancel: null
            });
          }
        } catch (error) {
          console.error('Error deleting company:', error);
          setNotification({
            isOpen: true,
            type: 'error',
            title: 'Error',
            message: 'An error occurred while deleting the company. Please try again.',
            onConfirm: () => setNotification({ ...notification, isOpen: false }),
            onCancel: null
          });
        }
      },
      onCancel: () => setNotification({ ...notification, isOpen: false })
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Companies...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Error Loading Companies</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchCompanies}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-semibold text-gray-900">Company Management</h1>
              <span className="px-3 py-1 bg-orange-100 text-orange-800 text-sm font-medium rounded-full">
                {companies.length} Companies
              </span>
            </div>
                         <div className="flex items-center space-x-3">
               <button
                 onClick={() => navigate('/admin')}
                 className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors duration-200 font-medium"
               >
                 ← Back to Dashboard
               </button>
               <button
                 onClick={() => setShowCreateModal(true)}
                 className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors duration-200 font-medium"
               >
                 + Add Company
               </button>
             </div>
          </div>
        </div>
      </div>

      {/* Companies Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {companies.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-orange-600 text-6xl mb-4">🏢</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Companies Found</h3>
            <p className="text-gray-600">There are no companies registered in the system yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((company) => (
              <div key={company.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <span className="text-orange-600 text-xl font-semibold">
                        {company.name?.charAt(0)?.toUpperCase() || 'C'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{company.name}</h3>
                      <p className="text-sm text-gray-500">{company.industry}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Location:</span>
                    <span className="text-sm font-medium text-gray-900">{company.location || 'Not specified'}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Website:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {company.website ? (
                        <a 
                          href={company.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Visit
                        </a>
                      ) : (
                        'Not specified'
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total Jobs:</span>
                    <span className="text-sm font-medium text-gray-900">{company.jobCount || 0}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Active Jobs:</span>
                    <span className="text-sm font-medium text-green-600">{company.activeJobs || 0}</span>
                  </div>

                  {company.employers && company.employers.length > 0 && (
                    <div className="border-t pt-3">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Employers:</h4>
                      <div className="space-y-1">
                        {company.employers.map((employer) => (
                          <div key={employer.id} className="flex items-center space-x-2">
                            <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-gray-600">
                                {employer.name?.charAt(0)?.toUpperCase() || 'E'}
                              </span>
                            </div>
                            <span className="text-xs text-gray-600">{employer.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {company.description && (
                    <div className="border-t pt-3">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Description:</h4>
                      <p className="text-xs text-gray-600 line-clamp-3">{company.description}</p>
                    </div>
                  )}
                </div>

                                 <div className="mt-4 pt-4 border-t border-gray-200">
                   <div className="flex justify-between items-center">
                     <div className="text-xs text-gray-500">
                       <span>Created: {new Date(company.createdAt).toLocaleDateString()}</span>
                       <br />
                       <span>Updated: {new Date(company.updatedAt).toLocaleDateString()}</span>
                     </div>
                     <button
                       onClick={() => handleDeleteCompany(company.id)}
                       className="text-red-600 hover:text-red-900 text-sm font-medium"
                     >
                       Delete
                     </button>
                   </div>
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>

             {/* Create Company Modal */}
       {showCreateModal && (
         <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
           <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
             <div className="mt-3">
               <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Company</h3>
               <form onSubmit={handleCreateCompany}>
                 <div className="space-y-4">
                   <div>
                     <label className="block text-sm font-medium text-gray-700">Company Name</label>
                     <input
                       type="text"
                       required
                       value={newCompany.name}
                       onChange={(e) => setNewCompany({...newCompany, name: e.target.value})}
                       className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                     />
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700">Industry</label>
                     <input
                       type="text"
                       required
                       value={newCompany.industry}
                       onChange={(e) => setNewCompany({...newCompany, industry: e.target.value})}
                       className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                     />
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700">Location</label>
                     <input
                       type="text"
                       value={newCompany.location}
                       onChange={(e) => setNewCompany({...newCompany, location: e.target.value})}
                       className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                     />
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700">Website</label>
                     <input
                       type="url"
                       value={newCompany.website}
                       onChange={(e) => setNewCompany({...newCompany, website: e.target.value})}
                       className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                     />
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700">Company Size</label>
                     <select
                       value={newCompany.size}
                       onChange={(e) => setNewCompany({...newCompany, size: e.target.value})}
                       className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                     >
                       <option value="small">Small (1-50 employees)</option>
                       <option value="medium">Medium (51-200 employees)</option>
                       <option value="large">Large (201+ employees)</option>
                     </select>
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700">Description</label>
                     <textarea
                       value={newCompany.description}
                       onChange={(e) => setNewCompany({...newCompany, description: e.target.value})}
                       rows={3}
                       className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                     />
                   </div>
                 </div>
                 <div className="flex justify-end space-x-3 mt-6">
                   <button
                     type="button"
                     onClick={() => setShowCreateModal(false)}
                     className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                   >
                     Cancel
                   </button>
                   <button
                     type="submit"
                     className="px-4 py-2 text-sm font-medium text-white bg-orange-600 border border-transparent rounded-md hover:bg-orange-700"
                   >
                     Create Company
                   </button>
                 </div>
               </form>
             </div>
           </div>
         </div>
       )}

       {/* Notification Modal */}
       <NotificationModal
         isOpen={notification.isOpen}
         type={notification.type}
         title={notification.title}
         message={notification.message}
         onConfirm={notification.onConfirm}
         onCancel={notification.onCancel}
         confirmText="OK"
         showCancel={false}
       />
     </div>
   );
 };

export default CompanyManagement;
