import { UserDB, JobDB } from '../database.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import { emailConfig, emailSettings, isEmailConfigured } from '../config/email.js';

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'supersecretkey', { expiresIn: '7d' });
};

// Register User
const register = async (req, res) => {
  try {
    const { fullName, email, password, phone, role } = req.body;

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const user = await UserDB.create({
      fullName,
      email,
      password: hashedPassword,
      phone,
      role: role || 'job_seeker',
      isActive: true,
      emailVerified: false,
      profile: {
        bio: '',
        location: '',
        skills: [],
        experience: '',
        education: '',
        linkedin: '',
        github: '',
        resume: ''
      }
    });

    // Generate token
    const token = generateToken(user.id);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: userWithoutPassword,
        token
      }
    });
  } catch (error) {
    if (error.message.includes('already exists')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Login User
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await UserDB.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Update last login
    await UserDB.update(user.id, { lastLogin: new Date().toISOString() });

    // Generate token
    const token = generateToken(user.id);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userWithoutPassword,
        token
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get Current User Profile
const getProfile = async (req, res) => {
  try {
    const user = await UserDB.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      data: userWithoutPassword
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Update User Profile
const updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    const allowedUpdates = [
      'fullName', 'phone', 'profile'
    ];

    // Filter out non-allowed updates
    const filteredUpdates = {};
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        filteredUpdates[key] = updates[key];
      }
    });

    const user = await UserDB.update(req.user.id, filteredUpdates);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: userWithoutPassword
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Change Password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await UserDB.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    await UserDB.update(req.user.id, { password: hashedPassword });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get User by ID (for public profiles)
const getUserById = async (req, res) => {
  try {
    const user = await UserDB.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Return comprehensive profile data for employers
    const publicProfile = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      location: user.profile?.location || user.location || '',
      bio: user.profile?.bio || user.bio || '',
      skills: user.profile?.skills || user.skills || [],
      experience: user.profile?.experience || user.experience || '',
      education: user.profile?.education || user.education || '',
      linkedin: user.profile?.linkedin || '',
      github: user.profile?.github || '',
      // Include CV builder data
      jobExperience: user.jobExperience || [],
      educationHistory: user.educationHistory || [],
      projects: user.projects || [],
      certifications: user.certifications || [],
      achievements: user.achievements || [],
      hobbies: user.hobbies || [],
      role: user.role,
      createdAt: user.createdAt
    };

    res.json({
      success: true,
      data: publicProfile
    });
  } catch (error) {
    console.error('Error fetching user by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get User Applications
const getUserApplications = async (req, res) => {
  try {
    
    // Get all jobs and filter for applications by this user
    const allJobs = await JobDB.findAll();
    const userApplications = [];
    
    allJobs.forEach(job => {
      if (job.applications && job.applications.length > 0) {
        const userJobApplications = job.applications.filter(app => app.applicant === req.user.id);
        
        userJobApplications.forEach(application => {
          userApplications.push({
            id: application.id,
            jobId: job.id,
            jobTitle: job.title,
            companyName: job.company,
            status: application.status || 'pending',
            coverLetter: application.coverLetter,
            expectedSalary: application.expectedSalary,
            availability: application.availability,
            appliedAt: application.appliedAt || job.createdAt
          });
        });
      }
    });
    
    // Sort by most recent first
    userApplications.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    
    res.json({
      success: true,
      data: userApplications
    });
  } catch (error) {
    console.error('Error getting user applications:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Forgot Password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Find user by email
    const user = await UserDB.findByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

    // Store reset token in user record
    await UserDB.update(user.id, {
      resetToken,
      resetTokenExpiry
    });

    // Check if email is configured
    if (!isEmailConfigured()) {
      return res.status(500).json({
        success: false,
        message: 'Email service is not configured. Please contact the administrator.',
        error: 'EMAIL_NOT_CONFIGURED'
      });
    }

    // Create email transporter
    const transporter = nodemailer.createTransport(emailConfig);

    // Email content
    const resetUrl = `${emailSettings.frontendUrl}/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: emailSettings.from,
      to: email,
      subject: emailSettings.subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb; text-align: center;">Password Reset Request</h2>
          <p>Hello ${user.fullName},</p>
          <p>You have requested to reset your password for your Smart Job Portal account.</p>
          <p>Click the button below to reset your password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Reset Password</a>
          </div>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this password reset, please ignore this email.</p>
          <p>Best regards,<br>Smart Job Portal Team</p>
        </div>
      `
    };

    // Send email
    await transporter.sendMail(mailOptions);

    res.json({
      success: true,
      message: 'Password reset email sent successfully'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send reset email. Please try again.',
      error: error.message
    });
  }
};

// Verify Reset Token
const verifyResetToken = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Reset token is required'
      });
    }

    // Find user with this reset token
    const user = await UserDB.findByResetToken(token);
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Check if token is expired
    if (new Date() > new Date(user.resetTokenExpiry)) {
      return res.status(400).json({
        success: false,
        message: 'Reset token has expired'
      });
    }

    res.json({
      success: true,
      message: 'Reset token is valid'
    });
  } catch (error) {
    console.error('Verify reset token error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Reset Password
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Reset token and new password are required'
      });
    }

    // Find user with this reset token
    const user = await UserDB.findByResetToken(token);
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Check if token is expired
    if (new Date() > new Date(user.resetTokenExpiry)) {
      return res.status(400).json({
        success: false,
        message: 'Reset token has expired'
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update user password and clear reset token
    await UserDB.update(user.id, {
      password: hashedPassword,
      resetToken: null,
      resetTokenExpiry: null
    });

    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password. Please try again.',
      error: error.message
    });
  }
};

// Delete Account
const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get user to check if they have any active applications or jobs
    const user = await UserDB.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is an employer and has active jobs
    if (user.role === 'employer') {
      const allJobs = await JobDB.findAll();
      const userJobs = allJobs.filter(job => job.employer === userId && job.status === 'active');
      
      if (userJobs.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete account with active job postings. Please delete or deactivate your jobs first.'
        });
      }
    }

    // Check if user is a job seeker and has pending applications
    if (user.role === 'job_seeker') {
      const allJobs = await JobDB.findAll();
      const userApplications = [];
      
      // Check all jobs for applications by this user
      allJobs.forEach(job => {
        if (job.applications && job.applications.length > 0) {
          const userJobApplications = job.applications.filter(app => app.applicant === userId && app.status === 'pending');
          userApplications.push(...userJobApplications);
        }
      });
      
      if (userApplications.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete account with pending job applications. Please withdraw your applications first.'
        });
      }
    }

    // Delete the user account
    await UserDB.delete(userId);

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete account. Please try again.',
      error: error.message
    });
  }
};

export default {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  getUserById,
  getUserApplications,
  forgotPassword,
  verifyResetToken,
  resetPassword,
  deleteAccount
}; 