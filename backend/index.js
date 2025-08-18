import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { emailConfig, isEmailConfigured } from './config/email.js';
import { sendApplicationStatusEmail } from './services/emailService.js';

// Import routes
import userRoutes from './routes/userRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import recommendationRoutes from './routes/recommendations.js';
import activityRoutes from './routes/activityRoutes.js';
import adminRoutes from './routes/adminRoutes.js';


dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploads)
app.use('/uploads', express.static('uploads'));

// Health check route
app.get('/api/v1/health', (req, res) => {
  res.json({
    success: true,
    message: 'Job Portal API is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Email configuration test route
app.get('/api/v1/test-email-config', (req, res) => {
  try {
    const configured = isEmailConfigured();
    if (configured) {
      res.json({
        success: true,
        message: 'Email configuration is valid',
        emailUser: emailConfig.auth.user,
        emailConfigured: true
      });
    } else {
      res.json({
        success: false,
        message: 'Email configuration is missing or invalid',
        emailConfigured: false
      });
    }
  } catch (error) {
    res.json({
      success: false,
      message: 'Error checking email configuration: ' + error.message,
      emailConfigured: false
    });
  }
});

// Email sending test route
app.post('/api/v1/test-email', async (req, res) => {
  try {
    const { to, subject, message } = req.body;
    
    if (!to || !subject || !message) {
      return res.json({
        success: false,
        message: 'Missing required fields: to, subject, message'
      });
    }

    const emailResult = await sendApplicationStatusEmail(
      to,
      'Test User',
      'Test Job',
      'Test Company',
      'shortlisted',
      'test-job-id'
    );

    if (emailResult.success) {
      res.json({
        success: true,
        message: 'Test email sent successfully',
        to: to
      });
    } else {
      res.json({
        success: false,
        message: 'Failed to send test email: ' + emailResult.message
      });
    }
  } catch (error) {
    res.json({
      success: false,
      message: 'Error sending test email: ' + error.message
    });
  }
});

// Basic test route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Job Portal API is running!',
    version: '1.0.0',
    database: 'JSON File Storage',
    endpoints: {
      users: '/api/v1/user',
      jobs: '/api/v1/jobs',
      companies: '/api/v1/companies',
      recommendations: '/api/v1/recommendations',
      activities: '/api/v1/activities',
      admin: '/api/v1/admin',
      health: '/api/v1/health',
      testEmailConfig: '/api/v1/test-email-config',
      testEmail: '/api/v1/test-email'
    }
  });
});

// API Routes
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/jobs', jobRoutes);
app.use('/api/v1/companies', companyRoutes);
app.use('/api/v1/recommendations', recommendationRoutes);
app.use('/api/v1/activities', activityRoutes);
app.use('/api/v1/admin', adminRoutes);


// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((error, req, res) => {
  console.error(error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 API available at http://localhost:${PORT}`);
  console.log(`🔗 Frontend should connect to http://localhost:${PORT}/api/v1`);
  console.log(`💾 Using JSON file storage (no external database required)`);
}); 