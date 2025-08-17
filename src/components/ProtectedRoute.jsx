import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requiredRole = null }) => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      let userData = localStorage.getItem('user');
      
      // If not in localStorage, check sessionStorage
      if (!userData) {
        userData = sessionStorage.getItem('user');
      }

      console.log('ProtectedRoute: Checking auth...', { token: !!token, userData: !!userData });

      if (!token || !userData) {
        console.log('ProtectedRoute: No auth data, redirecting to login');
        setIsAuthenticated(false);
        setIsLoading(false);
        navigate('/login', { replace: true });
        return;
      }

      try {
        const user = JSON.parse(userData);
        console.log('ProtectedRoute: User data parsed:', user);

        // Check if specific role is required
        if (requiredRole && user.role !== requiredRole) {
          console.log('ProtectedRoute: Role mismatch, redirecting to dashboard');
          setIsAuthenticated(false);
          setIsLoading(false);
          navigate('/dashboard', { replace: true });
          return;
        }

        console.log('ProtectedRoute: Auth successful');
        setIsAuthenticated(true);
        setIsLoading(false);
      } catch (error) {
        console.error('ProtectedRoute: Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsAuthenticated(false);
        setIsLoading(false);
        navigate('/login', { replace: true });
      }
    };

    checkAuth();
  }, [navigate, requiredRole]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  return children;
};

export default ProtectedRoute; 