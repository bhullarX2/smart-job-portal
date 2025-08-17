// Email configuration for password reset functionality
// For development, you can use Gmail with App Password
// For production, consider using services like SendGrid, AWS SES, or Mailgun

// Ensure environment variables are loaded
import dotenv from 'dotenv';
dotenv.config();

export const emailConfig = {
  // Gmail SMTP configuration (explicit settings)
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
  
  // Alternative: Gmail service configuration
  // service: 'gmail',
  // auth: {
  //   user: process.env.EMAIL_USER,
  //   pass: process.env.EMAIL_PASS
  // }
};

export const emailSettings = {
  from: process.env.EMAIL_USER,
  subject: 'Password Reset Request - Smart Job Portal',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173'
};

// Check if email credentials are properly configured
export const isEmailConfigured = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  
  return user && pass && user !== 'your-email@gmail.com' && pass !== 'your-app-password';
};

// Instructions for setting up Gmail App Password:
// 1. Enable 2-factor authentication on your Gmail account
// 2. Go to Google Account settings > Security > App passwords
// 3. Generate a new app password for "Mail"
// 4. Use that password in EMAIL_PASS environment variable
// 5. Use your Gmail address in EMAIL_USER environment variable
//
// To set environment variables in Windows PowerShell:
// $env:EMAIL_USER="your-email@gmail.com"
// $env:EMAIL_PASS="your-app-password"
//
// Or create a .env file in the backend directory with:
// EMAIL_USER=your-email@gmail.com
// EMAIL_PASS=your-app-password
