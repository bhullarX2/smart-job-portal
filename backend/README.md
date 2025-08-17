# Job Portal Backend API

A comprehensive REST API for a job portal built with Node.js, Express, and MongoDB.

## Features

- **User Authentication**: JWT-based authentication with role-based access
- **Job Management**: CRUD operations for job postings with search and filtering
- **Company Management**: Company profiles and job listings
- **Application System**: Job applications with status tracking
- **Search & Filtering**: Advanced search with multiple filters
- **Pagination**: Efficient data pagination for large datasets

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **CORS**: Cross-origin resource sharing enabled

## API Endpoints

### Authentication
- `POST /api/v1/user/register` - User registration
- `POST /api/v1/user/login` - User login
- `GET /api/v1/user/profile` - Get current user profile
- `PUT /api/v1/user/profile` - Update user profile
- `PUT /api/v1/user/change-password` - Change password

### Jobs
- `GET /api/v1/jobs` - Get all jobs (with filters)
- `GET /api/v1/jobs/:id` - Get job by ID
- `POST /api/v1/jobs` - Create new job (employer only)
- `PUT /api/v1/jobs/:id` - Update job (employer only)
- `DELETE /api/v1/jobs/:id` - Delete job (employer only)
- `POST /api/v1/jobs/:id/apply` - Apply for job (job seeker only)
- `GET /api/v1/jobs/employer/jobs` - Get employer's jobs
- `PUT /api/v1/jobs/:id/applications/:applicationId/status` - Update application status

### Companies
- `GET /api/v1/companies` - Get all companies (with filters)
- `GET /api/v1/companies/:id` - Get company by ID
- `GET /api/v1/companies/:id/jobs` - Get company jobs
- `POST /api/v1/companies` - Create company (employer only)
- `PUT /api/v1/companies/:id` - Update company (owner only)
- `DELETE /api/v1/companies/:id` - Delete company (owner only)
- `GET /api/v1/companies/owner/companies` - Get owner's companies

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file in the root directory:
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/jobportal
   JWT_SECRET=your_jwt_secret_key_here
   NODE_ENV=development
   ```

3. **Start MongoDB**
   Make sure MongoDB is running on your system.

4. **Run the Server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## Database Models

### User
- Authentication fields (email, password)
- Profile information (bio, skills, experience)
- Role-based access (job_seeker, employer, admin)

### Job
- Job details (title, description, requirements)
- Salary and benefits information
- Application tracking
- Search indexing

### Company
- Company profile and contact information
- Job listings and statistics
- Owner management

## Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": ["Detailed error messages"]
}
```

## Success Responses

Successful operations return:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

## Search & Filtering

### Jobs
- Text search across title, description, requirements
- Filter by location, job type, experience level
- Remote work options
- Company-specific filtering

### Companies
- Text search across name, description, industry
- Filter by industry, company size
- Sort by various criteria

## Pagination

List endpoints support pagination with query parameters:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)

Response includes pagination metadata:
```json
{
  "data": {
    "items": [...],
    "totalPages": 5,
    "currentPage": 1,
    "total": 50
  }
}
```

## Development

### File Structure
```
backend/
├── controllers/     # Route handlers
├── middleware/      # Authentication & validation
├── models/         # Database models
├── routes/         # API routes
├── index.js        # Server entry point
├── package.json    # Dependencies
└── README.md       # Documentation
```

### Adding New Features
1. Create model in `models/`
2. Add controller in `controllers/`
3. Define routes in `routes/`
4. Update main server file

## Testing

Test the API endpoints using tools like:
- Postman
- Insomnia
- curl commands

## Production Deployment

1. Set `NODE_ENV=production`
2. Use a strong JWT_SECRET
3. Configure MongoDB Atlas or production database
4. Set up proper CORS origins
5. Use environment variables for sensitive data

## License

ISC License 