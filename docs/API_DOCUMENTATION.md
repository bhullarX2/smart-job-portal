# API Documentation

## Base URL
```
http://localhost:5001/api/v1
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### Authentication

#### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "role": "jobseeker",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "username": "john_doe",
      "email": "john@example.com",
      "role": "jobseeker"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login User
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "username": "john_doe",
      "email": "john@example.com",
      "role": "jobseeker"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Forgot Password
```http
POST /auth/forgot-password
```

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset email sent"
}
```

#### Reset Password
```http
POST /auth/reset-password
```

**Request Body:**
```json
{
  "token": "reset_token_here",
  "password": "newpassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset successful"
}
```

### Users

#### Get User Profile
```http
GET /users/profile
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "jobseeker",
    "skills": ["JavaScript", "React", "Node.js"],
    "experience": "3 years",
    "education": "Bachelor's in Computer Science"
  }
}
```

#### Update User Profile
```http
PUT /users/profile
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "skills": ["JavaScript", "React", "Node.js", "Python"],
  "experience": "4 years",
  "education": "Bachelor's in Computer Science",
  "phone": "+1234567890",
  "location": "New York, NY"
}
```

#### Apply for Job
```http
POST /users/apply
```

**Request Body:**
```json
{
  "jobId": 1,
  "coverLetter": "I am excited to apply for this position...",
  "resume": "base64_encoded_resume_or_file_path"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Application submitted successfully",
  "data": {
    "applicationId": 1,
    "status": "pending"
  }
}
```

### Jobs

#### Get All Jobs
```http
GET /jobs
```

**Query Parameters:**
- `search` - Search term for job title or description
- `location` - Filter by location
- `type` - Filter by job type (full-time, part-time, contract)
- `category` - Filter by job category
- `page` - Page number for pagination
- `limit` - Number of items per page

**Response:**
```json
{
  "success": true,
  "data": {
    "jobs": [
      {
        "id": 1,
        "title": "Senior React Developer",
        "company": "Tech Corp",
        "location": "New York, NY",
        "type": "full-time",
        "salary": "$80,000 - $120,000",
        "description": "We are looking for a senior React developer...",
        "requirements": ["React", "JavaScript", "Node.js"],
        "postedDate": "2024-01-15T10:00:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "limit": 10
  }
}
```

#### Get Job by ID
```http
GET /jobs/:id
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Senior React Developer",
    "company": "Tech Corp",
    "location": "New York, NY",
    "type": "full-time",
    "salary": "$80,000 - $120,000",
    "description": "We are looking for a senior React developer...",
    "requirements": ["React", "JavaScript", "Node.js"],
    "responsibilities": ["Lead development team", "Code review"],
    "benefits": ["Health insurance", "401k", "Remote work"],
    "postedDate": "2024-01-15T10:00:00Z",
    "applications": 15
  }
}
```

#### Create Job (Employer Only)
```http
POST /jobs
```

**Request Body:**
```json
{
  "title": "Senior React Developer",
  "company": "Tech Corp",
  "location": "New York, NY",
  "type": "full-time",
  "salary": "$80,000 - $120,000",
  "description": "We are looking for a senior React developer...",
  "requirements": ["React", "JavaScript", "Node.js"],
  "responsibilities": ["Lead development team", "Code review"],
  "benefits": ["Health insurance", "401k", "Remote work"]
}
```

#### Update Job (Employer Only)
```http
PUT /jobs/:id
```

**Request Body:**
```json
{
  "title": "Senior React Developer",
  "salary": "$90,000 - $130,000",
  "description": "Updated job description..."
}
```

#### Delete Job (Employer Only)
```http
DELETE /jobs/:id
```

**Response:**
```json
{
  "success": true,
  "message": "Job deleted successfully"
}
```

### Companies

#### Get All Companies
```http
GET /companies
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Tech Corp",
      "description": "Leading technology company",
      "location": "New York, NY",
      "website": "https://techcorp.com",
      "logo": "logo_url_here"
    }
  ]
}
```

#### Create Company (Employer Only)
```http
POST /companies
```

**Request Body:**
```json
{
  "name": "Tech Corp",
  "description": "Leading technology company",
  "location": "New York, NY",
  "website": "https://techcorp.com",
  "logo": "base64_encoded_logo"
}
```

### Recommendations

#### Get Job Recommendations
```http
GET /recommendations
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Senior React Developer",
      "company": "Tech Corp",
      "matchScore": 95,
      "reason": "Matches your React and JavaScript skills"
    }
  ]
}
```

### Activities

#### Get User Activities
```http
GET /activities
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "type": "job_application",
      "description": "Applied for Senior React Developer at Tech Corp",
      "timestamp": "2024-01-15T10:00:00Z",
      "status": "pending"
    }
  ]
}
```

## Error Responses

### Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### Authentication Error
```json
{
  "success": false,
  "message": "Authentication failed",
  "error": "Invalid token"
}
```

### Not Found Error
```json
{
  "success": false,
  "message": "Resource not found",
  "error": "Job with id 999 not found"
}
```

### Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "Database connection failed"
}
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

API requests are limited to 100 requests per minute per IP address.

## File Upload

For file uploads (resumes, logos), use multipart/form-data:

```http
POST /users/apply
Content-Type: multipart/form-data

{
  "jobId": 1,
  "coverLetter": "I am excited to apply...",
  "resume": [file]
}
```

## Pagination

For endpoints that return lists, pagination is supported:

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```
