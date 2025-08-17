# Smart Job Portal

A comprehensive job portal application built with React.js frontend and Node.js backend, featuring job posting, application management, and intelligent job recommendations.

## 🚀 Features

### For Job Seekers
- **Smart Job Recommendations**: AI-powered job matching based on skills and preferences
- **Profile Management**: Create and manage professional profiles
- **CV Builder**: Generate professional CVs with built-in templates
- **Job Applications**: Easy application process with status tracking
- **Job Search**: Advanced search with filters and sorting options

### For Employers
- **Job Posting**: Create and manage job listings
- **Company Management**: Set up and manage company profiles
- **Application Management**: Review and manage job applications
- **Email Notifications**: Automated email system for application updates
- **Dashboard Analytics**: Track application statistics and performance

### Core Features
- **Authentication System**: Secure login/register with JWT tokens
- **Role-based Access**: Separate dashboards for job seekers and employers
- **Email Notifications**: Automated email system for various events
- **File Upload**: Support for resume and document uploads
- **Real-time Updates**: Live status updates for applications

## 🛠️ Technology Stack

### Frontend
- **React.js 19** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **SQLite** - Lightweight database
- **JWT** - Authentication tokens
- **Nodemailer** - Email service
- **Multer** - File upload handling
- **Natural** - NLP for job matching

## 📁 Project Structure

```
Axios/
├── src/                    # Frontend React application
│   ├── components/         # Reusable React components
│   ├── pages/             # Page components
│   ├── services/          # API service functions
│   └── assets/            # Static assets
├── backend/               # Node.js backend application
│   ├── controllers/       # Route controllers
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── services/         # Business logic services
│   ├── data/             # JSON data storage
│   └── config/           # Configuration files
├── public/               # Public static files
├── docs/                 # Documentation
└── scripts/              # Test and utility scripts
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Axios
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   cd ..
   ```

4. **Set up environment variables**
   ```bash
   # Copy the example environment file
   copy backend\env.example backend\.env
   # Edit the .env file with your configuration
   ```

5. **Start the development servers**

   **Terminal 1 - Backend:**
   ```bash
   cd backend
   npm run dev
   ```

   **Terminal 2 - Frontend:**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5001

## 📧 Email Configuration

The application uses Gmail SMTP for email notifications. To configure:

1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password
3. Update the email configuration in `backend/config/email.js`

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=5001
JWT_SECRET=your_jwt_secret_here
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### Database

The application uses SQLite for data storage. The database files are automatically created in the `backend/data/` directory.

## 📚 Documentation

- [API Documentation](docs/API_DOCUMENTATION.md) - Complete API reference
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md) - Production deployment instructions
- [Project Summary](docs/PROJECT_SUMMARY.md) - Detailed project overview

## 🧪 Testing

Run the test files to verify functionality:

```bash
# Test backend API
node scripts/test_backend_status.js

# Test authentication
node scripts/test_authentication_fix.js

# Test job operations
node scripts/test_job_posting_fix.js
```

## 📦 Build for Production

### Frontend
```bash
npm run build
```

### Backend
```bash
cd backend
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👥 Authors

- **Your Name** - *Initial work* - [YourGitHub](https://github.com/yourusername)

## 🙏 Acknowledgments

- React.js team for the amazing framework
- Express.js for the robust backend framework
- Tailwind CSS for the beautiful styling utilities
- All contributors and testers

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact: your.email@example.com

---

**Note**: This is a development version. For production deployment, ensure proper security measures, environment variables, and database backups are in place.
