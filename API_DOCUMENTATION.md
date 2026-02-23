# Backend API Documentation

## Overview

The Job Tracker backend now provides a complete REST API for the frontend to interact with. The API can be run in two modes:

1. **Development Mode** - Express.js server (port 3000)
2. **Production Mode** - AWS Lambda with API Gateway (serverless)

---

## Starting the API

### Development Mode (Express.js)

```bash
cd backend
npm install
npm start
```

Server runs on: **http://localhost:3000**

### AWS Lambda Mode (Serverless Offline)

```bash
cd backend
npm install
npm run start:offline
```

Server runs on: **http://localhost:3002**

### Stopping the Server

```bash
npm run stop
```

---

## API Endpoints

### Base URL

- **Development:** `http://localhost:3000`
- **Production:** `https://your-api-endpoint.execute-api.region.amazonaws.com`

---

## Endpoints

### Health Check

```
GET /health
```

Check if the API is running.

**Response (200):**

```json
{
  "status": "ok",
  "timestamp": "2026-02-23T15:30:00.000Z"
}
```

---

### Jobs

#### Get All Jobs

```
GET /jobs
```

Retrieve all job postings.

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "greenhouse-senior-developer-techcorp-2026",
      "title": "Senior React Developer",
      "company": "Tech Corp",
      "location": "San Francisco, CA",
      "source": "greenhouse",
      "url": "https://boards.greenhouse.io/techcorp/jobs/123",
      "postedDate": "2026-02-20T10:00:00.000Z",
      "createdAt": "2026-02-23T15:00:00.000Z"
    }
  ],
  "count": 1
}
```

---

#### Get Job by ID

```
GET /jobs/{id}
```

Retrieve a specific job by its ID.

**Path Parameters:**

- `id` (string, required) - Job ID

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": "greenhouse-senior-developer-techcorp-2026",
    "title": "Senior React Developer",
    "company": "Tech Corp",
    "location": "San Francisco, CA",
    "source": "greenhouse",
    "url": "https://boards.greenhouse.io/techcorp/jobs/123",
    "postedDate": "2026-02-20T10:00:00.000Z"
  }
}
```

**Response (404):**

```json
{
  "success": false,
  "error": "Job not found"
}
```

---

#### Search Jobs

```
GET /jobs/search?q={query}
```

Search jobs by title, company, or location.

**Query Parameters:**

- `q` (string, required) - Search query

**Example:**

```
GET /jobs/search?q=React
```

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "greenhouse-senior-developer-techcorp-2026",
      "title": "Senior React Developer",
      "company": "Tech Corp",
      "location": "San Francisco, CA",
      "source": "greenhouse",
      "url": "https://boards.greenhouse.io/techcorp/jobs/123",
      "postedDate": "2026-02-20T10:00:00.000Z"
    }
  ],
  "count": 1,
  "query": "React"
}
```

---

#### Get Jobs by Source

```
GET /jobs/source/{source}
```

Get all jobs from a specific job board.

**Path Parameters:**

- `source` (string, required) - Job source (greenhouse, lever, workable)

**Example:**

```
GET /jobs/source/greenhouse
```

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "greenhouse-senior-developer-techcorp-2026",
      "title": "Senior React Developer",
      "company": "Tech Corp",
      "location": "San Francisco, CA",
      "source": "greenhouse",
      "url": "https://boards.greenhouse.io/techcorp/jobs/123",
      "postedDate": "2026-02-20T10:00:00.000Z"
    }
  ],
  "count": 1,
  "source": "greenhouse"
}
```

---

#### Get Jobs by Company

```
GET /jobs/company/{company}
```

Get all jobs from a specific company.

**Path Parameters:**

- `company` (string, required) - Company name (URL encoded)

**Example:**

```
GET /jobs/company/Tech%20Corp
```

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "greenhouse-senior-developer-techcorp-2026",
      "title": "Senior React Developer",
      "company": "Tech Corp",
      "location": "San Francisco, CA",
      "source": "greenhouse",
      "url": "https://boards.greenhouse.io/techcorp/jobs/123",
      "postedDate": "2026-02-20T10:00:00.000Z"
    }
  ],
  "count": 1,
  "company": "Tech Corp"
}
```

---

### Scraping

#### Trigger Manual Scrape

```
POST /scrape
```

Manually trigger the job scraping process across all configured job boards.

**Request Body:** None

**Response (200):**

```json
{
  "success": true,
  "message": "Scraping completed",
  "totalJobs": 25,
  "newJobs": 5,
  "jobs": [
    {
      "id": "greenhouse-new-job-2026",
      "title": "New Job Posting",
      "company": "Tech Corp",
      "location": "New York, NY",
      "source": "greenhouse",
      "url": "https://...",
      "postedDate": "2026-02-23T15:30:00.000Z"
    }
  ]
}
```

---

#### Get Scraping Status

```
GET /scrape/status
```

Get the current status of the job scraping service.

**Response (200):**

```json
{
  "success": true,
  "totalJobs": 150,
  "status": "ready",
  "lastUpdated": "2026-02-23T15:30:00.000Z"
}
```

---

### Notifications

#### Subscribe to Email Notifications

```
POST /notifications/subscribe
```

Subscribe an email address to receive notifications for new jobs.

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Successfully subscribed to notifications",
  "email": "user@example.com"
}
```

**Response (400):**

```json
{
  "success": false,
  "error": "Invalid email format"
}
```

---

#### Unsubscribe from Email Notifications

```
POST /notifications/unsubscribe
```

Unsubscribe an email address from notifications.

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Successfully unsubscribed from notifications",
  "email": "user@example.com"
}
```

---

## Error Responses

All endpoints follow a consistent error response format:

### 400 Bad Request

```json
{
  "success": false,
  "error": "Description of what went wrong"
}
```

### 404 Not Found

```json
{
  "success": false,
  "error": "Resource not found"
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "error": "Failed to process request"
}
```

---

## CORS

All endpoints support CORS (Cross-Origin Resource Sharing). You can make requests from any origin.

---

## Rate Limiting

Currently, there is no rate limiting implemented. For production use, consider adding:

- Rate limiting middleware
- Request throttling
- API key authentication

---

## Authentication

Currently, there is no authentication. For production use, consider adding:

- JWT tokens
- API keys
- OAuth2

---

## Frontend Integration

The frontend uses the `src/services/api.js` file to communicate with this API.

### Example

```javascript
import { jobsService, scrapingService } from "./services/api";

// Fetch all jobs
const jobs = await jobsService.getAllJobs();

// Search jobs
const results = await jobsService.searchJobs("React");

// Trigger scraping
const scrapeResult = await scrapingService.triggerScrape();
```

---

## Testing

### Using cURL

```bash
# Get all jobs
curl http://localhost:3000/jobs

# Search jobs
curl "http://localhost:3000/jobs/search?q=React"

# Trigger scraping
curl -X POST http://localhost:3000/scrape

# Check status
curl http://localhost:3000/scrape/status
```

### Using Postman

1. Import the API endpoints
2. Set the base URL to `http://localhost:3000`
3. Test each endpoint

---

## Deployment

### AWS Lambda Deployment

```bash
npm run deploy
```

This will:

1. Create Lambda functions for each endpoint
2. Set up API Gateway
3. Configure DynamoDB tables
4. Set up IAM roles and permissions

**Prerequisites:**

- AWS CLI configured
- AWS credentials with appropriate permissions
- Serverless Framework installed

---

## Configuration

### Environment Variables

```bash
# Development
PORT=3000                    # Express server port
NODE_ENV=development         # Environment
JOBS_TABLE=jobs-table        # DynamoDB table name
NOTIFICATION_EMAIL=your@email.com  # Email for notifications

# AWS (Production)
AWS_REGION=us-east-1
AWS_PROFILE=default
```

---

## Troubleshooting

### Port Already in Use

```bash
npm run stop
npm start
```

### Database Connection Issues

Ensure DynamoDB is running (local or AWS configured).

### API Not Responding

Check:

1. Server is running (`npm start`)
2. Port is correct (3000 for Express, 3002 for serverless)
3. Check logs for errors

---

## Future Enhancements

- [ ] Database persistence for subscriptions
- [ ] Email notification system integration
- [ ] Authentication and authorization
- [ ] Rate limiting
- [ ] API versioning
- [ ] Webhook support
- [ ] Batch operations
- [ ] Advanced filtering
- [ ] Pagination
- [ ] API documentation (Swagger/OpenAPI)
