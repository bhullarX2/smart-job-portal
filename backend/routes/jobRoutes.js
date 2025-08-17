import express from 'express';
const router = express.Router();
import jobController from '../controllers/jobController.js';
import { auth, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import multer from 'multer';
import { JobDB } from '../database.js';

// Public routes
router.get('/', jobController.getJobs);
router.get('/employer/jobs', auth, authorize('employer', 'admin'), jobController.getEmployerJobs);

// Test route for debugging
router.get('/test/delete/:id', (req, res) => {
  console.log('Test delete route hit');
  console.log('Job ID:', req.params.id);
  res.json({ success: true, message: 'Test route working', jobId: req.params.id });
});

// Test auth route
router.get('/test/auth', auth, (req, res) => {
  console.log('Test auth route hit');
  console.log('User:', req.user);
  res.json({ success: true, message: 'Auth working', user: req.user });
});

// Job-specific routes
router.get('/:id', jobController.getJobById);
router.post('/', auth, authorize('employer', 'admin'), jobController.createJob);
router.put('/:id', auth, authorize('employer', 'admin'), jobController.updateJob);
router.delete('/:id', auth, authorize('employer', 'admin'), jobController.deleteJob);
router.post('/:id/apply', auth, authorize('job_seeker'), upload.single('resume'), (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 5MB.'
      });
    }
  } else if (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  next();
}, jobController.applyForJob);

// Download resume file
router.get('/application/:jobId/:applicationId/resume', auth, authorize('employer', 'admin'), (req, res) => {
  try {
    const { jobId, applicationId } = req.params;
    const job = JobDB.findById(jobId);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    const application = job.applications?.find(app => app.id === applicationId);
    if (!application || !application.resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }
    
    // Check if user is authorized to view this resume
    if (job.employer !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this resume'
      });
    }
    
    res.download(application.resume.path, application.resume.originalName);
  } catch (error) {
    console.error('Error downloading resume:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading resume'
    });
  }
});

router.put('/:id/application-status', auth, authorize('employer', 'admin'), jobController.updateApplicationStatus);

// Email recommendations route
router.post('/send-recommendations-email', auth, authorize('job_seeker'), jobController.sendRecommendationsEmail);

export default router; 