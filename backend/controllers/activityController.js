import { ActivityDB } from '../database.js';

// Get user activities
const getUserActivities = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 20, unreadOnly = false } = req.query;
    
    let activities = ActivityDB.findByUserId(userId);
    
    // Filter unread activities if requested
    if (unreadOnly === 'true') {
      activities = activities.filter(activity => !activity.read);
    }
    
    // Apply limit
    if (limit) {
      activities = activities.slice(0, parseInt(limit));
    }
    
    res.json({
      success: true,
      data: activities,
      count: activities.length
    });
  } catch (error) {
    console.error('Error fetching user activities:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Mark activity as read
const markActivityAsRead = async (req, res) => {
  try {
    const { activityId } = req.params;
    const userId = req.user.id;
    
    const activity = ActivityDB.markAsRead(activityId);
    
    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found'
      });
    }
    
    // Verify the activity belongs to the user
    if (activity.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    res.json({
      success: true,
      message: 'Activity marked as read',
      data: activity
    });
  } catch (error) {
    console.error('Error marking activity as read:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Mark all activities as read for user
const markAllActivitiesAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const updatedActivities = ActivityDB.markAllAsRead(userId);
    
    res.json({
      success: true,
      message: 'All activities marked as read',
      data: updatedActivities,
      count: updatedActivities.length
    });
  } catch (error) {
    console.error('Error marking all activities as read:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get unread count
const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;
    const count = ActivityDB.getUnreadCount(userId);
    
    res.json({
      success: true,
      data: { unreadCount: count }
    });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

export default {
  getUserActivities,
  markActivityAsRead,
  markAllActivitiesAsRead,
  getUnreadCount
};
