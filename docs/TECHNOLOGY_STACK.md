# Technology Stack - Smart Job Portal

## 🎯 **Project Overview**
**Smart Job Portal** is a full-stack web application built with modern technologies for job posting, searching, and application management.

## 🏗️ **Architecture**
```
Frontend (React) ←→ Backend (Node.js/Express) ←→ Database (JSON Files)
```

---

## 🎨 **Frontend Technologies**

### **Core Framework**
- **React 19.1.0** - Modern JavaScript library for building user interfaces
- **React Router DOM 7.7.1** - Client-side routing for React applications

### **Build Tools & Development**
- **Vite 7.0.4** - Fast build tool and development server
- **ESLint 9.30.1** - Code linting and quality assurance
- **TypeScript Support** - Type definitions for React components

### **Styling & UI**
- **Tailwind CSS 4.1.11** - Utility-first CSS framework
- **@tailwindcss/vite** - Vite plugin for Tailwind CSS
- **Custom CSS** - Additional styling for components

### **HTTP Client**
- **Axios 1.11.0** - Promise-based HTTP client for API calls

### **File Handling**
- **Multer 2.0.2** - Middleware for handling multipart/form-data (file uploads)

---

## ⚙️ **Backend Technologies**

### **Runtime & Framework**
- **Node.js** - JavaScript runtime environment
- **Express.js 4.18.2** - Web application framework for Node.js
- **ES Modules** - Modern JavaScript module system

### **Authentication & Security**
- **bcryptjs 2.4.3** - Password hashing and verification
- **jsonwebtoken 9.0.2** - JWT token generation and verification

### **Database & Storage**
- **JSON Files** - Primary data storage (users.json, jobs.json, etc.)
- **SQLite3 5.1.7** - Lightweight database (alternative storage)
- **better-sqlite3 12.2.0** - Enhanced SQLite3 wrapper

### **File Upload & Processing**
- **Multer 2.0.2** - File upload middleware
- **Natural 8.1.0** - Natural language processing for job matching

### **Data Processing & Analysis**
- **Compromise 14.14.4** - Natural language processing
- **compromise-dates 3.7.1** - Date parsing and processing
- **compromise-numbers 1.4.0** - Number parsing and processing

### **Development Tools**
- **Nodemon 3.0.1** - Auto-restart server during development
- **CORS 2.8.5** - Cross-Origin Resource Sharing middleware
- **dotenv 16.3.1** - Environment variable management

---

## 📊 **Database Technologies**

### **Primary Storage**
- **JSON Files** - File-based database system
  - `users.json` - User accounts and profiles
  - `jobs.json` - Job postings and applications
  - `technology_jobs.json` - Pre-loaded job listings
  - `companies.json` - Company information

### **Backup System**
- **Automatic Backups** - `.backup` files for data safety
- **Version Control** - Git-based backup management

---

## 🛠️ **Development Tools & Environment**

### **Package Management**
- **npm** - Node Package Manager
- **package.json** - Dependency management and scripts

### **Code Quality**
- **ESLint** - JavaScript/React code linting
- **ESLint React Hooks** - React Hooks rules
- **ESLint React Refresh** - React Refresh rules

### **Version Control**
- **Git** - Source code version control
- **GitHub** - Code repository hosting

---

## 🚀 **Deployment & Production**

### **Build Process**
- **Vite Build** - Production build optimization
- **Static File Serving** - Optimized asset delivery

### **Environment Management**
- **Environment Variables** - Configuration management
- **Development/Production** - Environment-specific settings

---

## 📱 **Features & Capabilities**

### **User Management**
- User registration and authentication
- Role-based access (Employer/Job Seeker)
- Profile management
- Session management

### **Job Management**
- Job posting and editing
- Job search and filtering
- Application submission
- Status tracking

### **Advanced Features**
- **AI-Powered Job Matching** - Natural language processing
- **File Upload** - Resume and document handling
- **Real-time Updates** - Live data synchronization
- **Role Switching** - Seamless account switching

### **Security Features**
- Password hashing (bcrypt)
- JWT token authentication
- CORS protection
- Input validation

---

## 🔧 **Development Scripts**

### **Frontend Scripts**
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

### **Backend Scripts**
```bash
npm start        # Start production server
npm run dev      # Start development server with nodemon
```

---

## 📈 **Performance & Optimization**

### **Frontend Optimization**
- **Vite** - Fast hot module replacement
- **Code Splitting** - Lazy loading of components
- **Tree Shaking** - Unused code elimination

### **Backend Optimization**
- **Express Middleware** - Efficient request processing
- **JSON File Caching** - Fast data access
- **Compression** - Response size optimization

---

## 🔒 **Security Measures**

### **Authentication**
- JWT token-based authentication
- Secure password hashing
- Session management

### **Data Protection**
- Input sanitization
- CORS configuration
- File upload validation

---

## 🌐 **Browser Support**
- **Modern Browsers** - Chrome, Firefox, Safari, Edge
- **ES6+ Features** - Modern JavaScript support
- **Responsive Design** - Mobile and desktop compatibility

---

## 📊 **Technology Summary**

| Category | Technology | Version | Purpose |
|----------|------------|---------|---------|
| **Frontend** | React | 19.1.0 | UI Framework |
| **Routing** | React Router | 7.7.1 | Client-side routing |
| **Styling** | Tailwind CSS | 4.1.11 | CSS Framework |
| **Build Tool** | Vite | 7.0.4 | Development & Build |
| **Backend** | Node.js + Express | 4.18.2 | Server Framework |
| **Database** | JSON Files | - | Data Storage |
| **Authentication** | JWT + bcrypt | 9.0.2 + 2.4.3 | Security |
| **HTTP Client** | Axios | 1.11.0 | API Communication |
| **File Upload** | Multer | 2.0.2 | File Handling |
| **NLP** | Natural + Compromise | 8.1.0 + 14.14.4 | Job Matching |
| **Linting** | ESLint | 9.30.1 | Code Quality |

---

## 🎯 **Key Strengths**

✅ **Modern Stack** - Latest versions of React, Node.js, and tools
✅ **Fast Development** - Vite for rapid development
✅ **Scalable Architecture** - Modular component structure
✅ **Security Focused** - JWT, bcrypt, input validation
✅ **AI Integration** - Natural language processing for job matching
✅ **File Management** - Resume upload and document handling
✅ **Role Management** - Employer/Job Seeker role switching
✅ **Real-time Features** - Live updates and notifications

Your Smart Job Portal is built with a modern, robust, and scalable technology stack! 🚀 