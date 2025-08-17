import nodemailer from 'nodemailer';
import { emailConfig, emailSettings, isEmailConfigured } from '../config/email.js';

// Create email transporter
const createTransporter = () => {
  if (!isEmailConfigured()) {
    console.log('⚠️ Email service not configured. Skipping email sending.');
    return null;
  }

  return nodemailer.createTransport(emailConfig);
};

// Send application status update email
export const sendApplicationStatusEmail = async (applicantEmail, applicantName, jobTitle, companyName, status, jobId) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('📧 Email not sent - service not configured');
      return { success: false, message: 'Email service not configured' };
    }

    const statusMessages = {
      'pending': 'Your application is under review',
      'under_review': 'Your application is being reviewed by our team',
      'shortlisted': 'Congratulations! You have been shortlisted for this position',
      'interview_scheduled': 'Great news! You have been invited for an interview',
      'hired': '🎉 Congratulations! You have been hired for this position!',
      'rejected': 'Thank you for your interest, but we have decided to move forward with other candidates'
    };

    const statusColors = {
      'pending': '#fbbf24',
      'under_review': '#3b82f6',
      'shortlisted': '#10b981',
      'interview_scheduled': '#8b5cf6',
      'hired': '#059669',
      'rejected': '#ef4444'
    };

    const statusMessage = statusMessages[status] || 'Your application status has been updated';
    const statusColor = statusColors[status] || '#6b7280';

    const jobUrl = `${emailSettings.frontendUrl}/find-job?job=${jobId}`;

    const mailOptions = {
      from: emailSettings.from,
      to: applicantEmail,
      subject: `Application Status Update - ${jobTitle} at ${companyName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9fafb; padding: 20px;">
          <div style="background-color: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #1f2937; margin: 0; font-size: 24px;">Application Status Update</h1>
              <p style="color: #6b7280; margin: 10px 0 0 0;">Smart Job Portal</p>
            </div>

            <!-- Greeting -->
            <div style="margin-bottom: 25px;">
              <p style="color: #374151; font-size: 16px; margin: 0;">Hello ${applicantName},</p>
            </div>

            <!-- Status Update -->
            <div style="background-color: #f3f4f6; border-radius: 6px; padding: 20px; margin-bottom: 25px;">
              <div style="display: flex; align-items: center; margin-bottom: 15px;">
                <div style="width: 12px; height: 12px; border-radius: 50%; background-color: ${statusColor}; margin-right: 10px;"></div>
                <h2 style="color: #1f2937; margin: 0; font-size: 18px; text-transform: capitalize;">${status.replace('_', ' ')}</h2>
              </div>
              <p style="color: #4b5563; margin: 0; line-height: 1.6;">${statusMessage}</p>
            </div>

            <!-- Job Details -->
            <div style="background-color: #f8fafc; border-left: 4px solid #3b82f6; padding: 15px; margin-bottom: 25px;">
              <h3 style="color: #1f2937; margin: 0 0 10px 0; font-size: 16px;">Job Details</h3>
              <p style="color: #4b5563; margin: 0 0 5px 0;"><strong>Position:</strong> ${jobTitle}</p>
              <p style="color: #4b5563; margin: 0;"><strong>Company:</strong> ${companyName}</p>
            </div>

            <!-- Action Button -->
            <div style="text-align: center; margin-bottom: 25px;">
              <a href="${jobUrl}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 500;">
                View Job Details
              </a>
            </div>

            <!-- Footer -->
            <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; text-align: center;">
              <p style="color: #6b7280; font-size: 14px; margin: 0;">
                This is an automated message from Smart Job Portal.<br>
                Please do not reply to this email.
              </p>
            </div>
          </div>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('📧 Application status email sent successfully to:', applicantEmail);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('❌ Error sending application status email:', error);
    return { success: false, error: error.message };
  }
};

// Send new job recommendation email
export const sendJobRecommendationEmail = async (userEmail, userName, recommendedJobs) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('📧 Email not sent - service not configured');
      return { success: false, message: 'Email service not configured' };
    }

    // Limit to top 5 recommendations for email
    const topJobs = recommendedJobs.slice(0, 5);

    const jobsList = topJobs.map(job => `
      <div style="background-color: #f8fafc; border-radius: 6px; padding: 15px; margin-bottom: 15px;">
        <h3 style="color: #1f2937; margin: 0 0 8px 0; font-size: 16px;">${job.title}</h3>
        <p style="color: #4b5563; margin: 0 0 5px 0;"><strong>Company:</strong> ${job.company}</p>
        <p style="color: #4b5563; margin: 0 0 5px 0;"><strong>Location:</strong> ${job.location}</p>
        <p style="color: #4b5563; margin: 0 0 8px 0;"><strong>Match Score:</strong> <span style="color: #059669; font-weight: 600;">${job.matchScore}%</span></p>
        <a href="${emailSettings.frontendUrl}/find-job?job=${job.id}" style="color: #3b82f6; text-decoration: none; font-size: 14px;">View Job →</a>
      </div>
    `).join('');

    const mailOptions = {
      from: emailSettings.from,
      to: userEmail,
      subject: `New Job Recommendations for You - ${topJobs.length} Matching Positions`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9fafb; padding: 20px;">
          <div style="background-color: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #1f2937; margin: 0; font-size: 24px;">🎯 New Job Recommendations</h1>
              <p style="color: #6b7280; margin: 10px 0 0 0;">Smart Job Portal</p>
            </div>

            <!-- Greeting -->
            <div style="margin-bottom: 25px;">
              <p style="color: #374151; font-size: 16px; margin: 0;">Hello ${userName},</p>
              <p style="color: #4b5563; font-size: 16px; margin: 10px 0 0 0;">
                We found ${recommendedJobs.length} new job opportunities that match your profile! 
                Here are the top ${topJobs.length} recommendations:
              </p>
            </div>

            <!-- Job Recommendations -->
            <div style="margin-bottom: 25px;">
              ${jobsList}
            </div>

            <!-- Action Button -->
            <div style="text-align: center; margin-bottom: 25px;">
              <a href="${emailSettings.frontendUrl}/job-recommendations" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 500;">
                View All Recommendations
              </a>
            </div>

            <!-- Additional Info -->
            <div style="background-color: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 15px; margin-bottom: 25px;">
              <h3 style="color: #1e293b; margin: 0 0 8px 0; font-size: 14px;">💡 Tip</h3>
              <p style="color: #475569; margin: 0; font-size: 14px; line-height: 1.5;">
                Keep your profile updated with your latest skills and experience to get even better job matches!
              </p>
            </div>

            <!-- Footer -->
            <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; text-align: center;">
              <p style="color: #6b7280; font-size: 14px; margin: 0;">
                This is an automated message from Smart Job Portal.<br>
                You can unsubscribe from these notifications in your account settings.
              </p>
            </div>
          </div>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('📧 Job recommendation email sent successfully to:', userEmail);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('❌ Error sending job recommendation email:', error);
    return { success: false, error: error.message };
  }
};

// Send new job posted notification to relevant users
export const sendNewJobNotification = async (jobData, matchingUsers) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('📧 Email not sent - service not configured');
      return { success: false, message: 'Email service not configured' };
    }

    // Limit to top 10 users to avoid spam
    const topUsers = matchingUsers.slice(0, 10);

    const emailPromises = topUsers.map(user => {
      const mailOptions = {
        from: emailSettings.from,
        to: user.email,
        subject: `New Job Alert: ${jobData.title} at ${jobData.company}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9fafb; padding: 20px;">
            <div style="background-color: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <!-- Header -->
              <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #1f2937; margin: 0; font-size: 24px;">🚀 New Job Alert!</h1>
                <p style="color: #6b7280; margin: 10px 0 0 0;">Smart Job Portal</p>
              </div>

              <!-- Greeting -->
              <div style="margin-bottom: 25px;">
                <p style="color: #374151; font-size: 16px; margin: 0;">Hello ${user.fullName},</p>
                <p style="color: #4b5563; font-size: 16px; margin: 10px 0 0 0;">
                  A new job has been posted that matches your profile!
                </p>
              </div>

              <!-- Job Details -->
              <div style="background-color: #f0f9ff; border-radius: 6px; padding: 20px; margin-bottom: 25px;">
                <h2 style="color: #1e293b; margin: 0 0 15px 0; font-size: 20px;">${jobData.title}</h2>
                <p style="color: #475569; margin: 0 0 8px 0;"><strong>Company:</strong> ${jobData.company}</p>
                <p style="color: #475569; margin: 0 0 8px 0;"><strong>Location:</strong> ${jobData.location}</p>
                <p style="color: #475569; margin: 0 0 8px 0;"><strong>Type:</strong> ${jobData.jobType}</p>
                <p style="color: #475569; margin: 0 0 8px 0;"><strong>Experience:</strong> ${jobData.experienceLevel}</p>
                ${jobData.salary ? `<p style="color: #475569; margin: 0;"><strong>Salary:</strong> ${jobData.salary}</p>` : ''}
              </div>

              <!-- Action Button -->
              <div style="text-align: center; margin-bottom: 25px;">
                <a href="${emailSettings.frontendUrl}/find-job?job=${jobData.id}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 500;">
                  Apply Now
                </a>
              </div>

              <!-- Footer -->
              <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; text-align: center;">
                <p style="color: #6b7280; font-size: 14px; margin: 0;">
                  This is an automated message from Smart Job Portal.<br>
                  You can unsubscribe from these notifications in your account settings.
                </p>
              </div>
            </div>
          </div>
        `
      };

      return transporter.sendMail(mailOptions);
    });

    const results = await Promise.allSettled(emailPromises);
    const successful = results.filter(result => result.status === 'fulfilled').length;
    const failed = results.filter(result => result.status === 'rejected').length;

    console.log(`📧 New job notification emails sent: ${successful} successful, ${failed} failed`);
    return { 
      success: true, 
      sent: successful, 
      failed: failed,
      total: topUsers.length 
    };
  } catch (error) {
    console.error('❌ Error sending new job notifications:', error);
    return { success: false, error: error.message };
  }
};

// Test email service
export const testEmailService = async (testEmail) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      return { success: false, message: 'Email service not configured' };
    }

    const mailOptions = {
      from: emailSettings.from,
      to: testEmail,
      subject: 'Email Service Test - Smart Job Portal',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #1f2937;">✅ Email Service Test Successful</h1>
          <p style="color: #4b5563;">The email service is working correctly!</p>
          <p style="color: #6b7280; font-size: 14px;">This is a test email from Smart Job Portal.</p>
        </div>
      `
    };

    const result = await transporter.sendMail(mailOptions);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('❌ Email service test failed:', error);
    return { success: false, error: error.message };
  }
};
