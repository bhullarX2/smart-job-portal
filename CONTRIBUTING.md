# Contributing to Smart Job Portal

Thank you for your interest in contributing to the Smart Job Portal! This document provides guidelines and information for contributors.

## 🤝 How to Contribute

### 1. Fork the Repository
1. Go to the [Smart Job Portal repository](https://github.com/yourusername/smart-job-portal)
2. Click the "Fork" button in the top-right corner
3. Clone your forked repository to your local machine

### 2. Set Up Development Environment
```bash
# Clone your fork
git clone https://github.com/yourusername/smart-job-portal.git
cd smart-job-portal

# Install dependencies
npm run install:all

# Set up environment variables
copy backend\env.example backend\.env
# Edit backend\.env with your configuration
```

### 3. Create a Feature Branch
```bash
git checkout -b feature/your-feature-name
```

### 4. Make Your Changes
- Follow the coding standards outlined below
- Write clear, descriptive commit messages
- Test your changes thoroughly

### 5. Test Your Changes
```bash
# Test backend
npm run test

# Test authentication
npm run test:auth

# Test job operations
npm run test:jobs

# Test email system
npm run test:email
```

### 6. Commit Your Changes
```bash
git add .
git commit -m "feat: add new feature description"
```

### 7. Push and Create a Pull Request
```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub with a clear description of your changes.

## 📋 Development Guidelines

### Code Style

#### JavaScript/React
- Use ES6+ features
- Follow React best practices
- Use functional components with hooks
- Implement proper error handling
- Add JSDoc comments for complex functions

#### CSS/Styling
- Use Tailwind CSS utility classes
- Follow responsive design principles
- Maintain consistent spacing and typography

#### Backend
- Use async/await for asynchronous operations
- Implement proper error handling
- Follow RESTful API conventions
- Add input validation

### File Naming Conventions
- **Components**: PascalCase (e.g., `JobCard.jsx`)
- **Pages**: PascalCase (e.g., `Dashboard.jsx`)
- **Services**: camelCase (e.g., `userService.js`)
- **Utilities**: camelCase (e.g., `dateUtils.js`)

### Commit Message Format
Use conventional commit messages:
```
type(scope): description

feat: add new user registration feature
fix: resolve email sending issue
docs: update API documentation
style: improve button styling
refactor: restructure authentication logic
test: add unit tests for user service
chore: update dependencies
```

### Pull Request Guidelines

#### Before Submitting
- [ ] Code follows the project's style guidelines
- [ ] All tests pass
- [ ] New features include tests
- [ ] Documentation is updated
- [ ] No console.log statements in production code
- [ ] No sensitive information in commits

#### Pull Request Template
```markdown
## Description
Brief description of the changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] My code follows the style guidelines
- [ ] I have performed a self-review
- [ ] I have commented my code where necessary
- [ ] I have made corresponding changes to documentation
- [ ] My changes generate no new warnings
```

## 🐛 Reporting Bugs

### Before Reporting
1. Check if the issue has already been reported
2. Try to reproduce the issue with the latest version
3. Check the documentation and existing issues

### Bug Report Template
```markdown
## Bug Description
Clear and concise description of the bug

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

## Expected Behavior
What you expected to happen

## Actual Behavior
What actually happened

## Environment
- OS: [e.g. Windows 10]
- Browser: [e.g. Chrome 91]
- Node.js version: [e.g. 18.0.0]
- npm version: [e.g. 8.0.0]

## Additional Context
Any other context about the problem
```

## 💡 Feature Requests

### Feature Request Template
```markdown
## Feature Description
Clear and concise description of the feature

## Problem Statement
What problem does this feature solve?

## Proposed Solution
How would you like to see this implemented?

## Alternative Solutions
Any alternative solutions you've considered

## Additional Context
Any other context or screenshots
```

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm run test

# Run specific test categories
npm run test:auth
npm run test:jobs
npm run test:email
```

### Writing Tests
- Write tests for new features
- Ensure good test coverage
- Use descriptive test names
- Test both success and error cases

## 📚 Documentation

### Updating Documentation
- Keep README.md up to date
- Update API documentation for new endpoints
- Add comments for complex code
- Update deployment guides if needed

## 🔧 Development Setup

### Prerequisites
- Node.js (v18 or higher)
- npm (v8 or higher)
- Git

### Environment Variables
Create a `.env` file in the backend directory:
```env
PORT=5001
JWT_SECRET=your_jwt_secret_here
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### Database Setup
The application uses SQLite by default. The database files are automatically created in the `backend/data/` directory.

## 🚀 Deployment

### Local Development
```bash
# Start backend
npm run backend

# Start frontend (in another terminal)
npm run dev
```

### Production Build
```bash
# Build frontend
npm run build

# Start backend in production
npm run backend:start
```

## 📞 Getting Help

### Communication Channels
- **Issues**: Use GitHub Issues for bugs and feature requests
- **Discussions**: Use GitHub Discussions for questions and ideas
- **Email**: Contact maintainers directly for sensitive issues

### Before Asking for Help
1. Check the documentation
2. Search existing issues
3. Try to reproduce the problem
4. Provide detailed information

## 🏆 Recognition

### Contributors
All contributors will be recognized in:
- The project README
- Release notes
- Contributor hall of fame

### Types of Contributions
We welcome all types of contributions:
- 🐛 Bug reports and fixes
- ✨ New features
- 📚 Documentation improvements
- 🎨 UI/UX enhancements
- 🧪 Test additions
- 🔧 Tooling improvements

## 📄 License

By contributing to this project, you agree that your contributions will be licensed under the ISC License.

## 🙏 Thank You

Thank you for contributing to the Smart Job Portal! Your contributions help make this project better for everyone.

---

**Note**: This is a living document. If you have suggestions for improving these guidelines, please submit a pull request!
