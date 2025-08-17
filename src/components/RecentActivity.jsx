import React, { useState, useEffect, useCallback } from 'react';
import { getUserActivities, markActivityAsRead, markAllActivitiesAsRead } from '../services/activityService';

const RecentActivity = ({ limit = 10, showHeader = true, onActivityClick }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getUserActivities(limit);
      setActivities(response.data || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching activities:', err);
      setError('Failed to load activities');
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleActivityClick = async (activity) => {
    try {
      // Mark as read if not already read
      if (!activity.read) {
        await markActivityAsRead(activity.id);
        // Update local state
        setActivities(prev => 
          prev.map(a => 
            a.id === activity.id ? { ...a, read: true } : a
          )
        );
      }
      
      // Call parent handler if provided
      if (onActivityClick) {
        onActivityClick(activity);
      }
    } catch (err) {
      console.error('Error marking activity as read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllActivitiesAsRead();
      // Update local state
      setActivities(prev => 
        prev.map(activity => ({ ...activity, read: true }))
      );
    } catch (err) {
      console.error('Error marking all activities as read:', err);
    }
  };

  const getActivityIcon = (activity) => {
    return activity.icon || '📝';
  };

  const getActivityColor = (activity) => {
    if (activity.read) {
      return 'text-gray-500';
    }
    
    switch (activity.priority) {
      case 'high':
        return 'text-green-600';
      case 'medium':
        return 'text-blue-600';
      case 'low':
        return 'text-gray-600';
      default:
        return 'text-gray-600';
    }
  };

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {showHeader && (
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
            <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
          </div>
        )}
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-1 animate-pulse"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {showHeader && (
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
          </div>
        )}
        <div className="text-center py-4">
          <p className="text-red-600">{error}</p>
          <button 
            onClick={fetchActivities}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {showHeader && (
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
          {activities.length > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="text-sm text-blue-600 hover:text-blue-800 transition-colors duration-200"
            >
              Mark all as read
            </button>
          )}
        </div>
      )}
      
      {activities.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-2">📝</div>
          <p className="text-gray-500">No recent activity</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activities.slice(0, limit).map((activity, index) => (
            <div
              key={activity.id || index}
              onClick={() => handleActivityClick(activity)}
              className={`flex items-start space-x-3 p-3 rounded-lg cursor-pointer transition-colors duration-200 ${
                activity.read ? 'hover:bg-gray-50' : 'bg-blue-50 hover:bg-blue-100'
              }`}
            >
              <div className={`text-lg ${getActivityColor(activity)}`}>
                {getActivityIcon(activity)}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${getActivityColor(activity)}`}>
                  {activity.title}
                </p>
                {activity.description && (
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                    {activity.description}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  {getTimeAgo(activity.createdAt)}
                </p>
              </div>
              {!activity.read && (
                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentActivity;
