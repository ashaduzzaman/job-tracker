# Backend API Setup Guide

## What Changed?

✅ **Backend is now ready for frontend!**

The backend now includes complete REST API endpoints that the frontend can communicate with.

### Before

- Only scheduled Lambda function for scraping
- No API endpoints
- Frontend couldn't fetch data

### After

✅ Express.js API server for local development  
✅ All REST endpoints implemented  
✅ AWS Lambda HTTP endpoints configured  
✅ CORS enabled for frontend  
✅ Comprehensive API documentation

---

## Architecture

### Development Mode

```
Frontend (React)           Backend API (Express)      Database
==============             ==================         ========
localhost:3000      <--->  localhost:3000      <--->  DynamoDB
```

### Production Mode (AWS)

```
CloudFront                 API Gateway              Lambda          DynamoDB
==========                 ===========              ======          ========
S3 Bucket          <--->  REST API       <--->  Handlers   <--->  Table
```

---

## Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Start the Backend API

```bash
npm start
```

Server runs on: **http://localhost:3000**

You should see:

```
╔══════════════════════════════════════╗
║  Job Tracker API Server              ║
║  Listening on port: 3000             ║
║  Environment: development            ║
╚══════════════════════════════════════╝
```

### 3. Start the Frontend (in another terminal)

```bash
cd frontend
npm install
npm start
```

Frontend opens at: **http://localhost:3000** (React dev server)

---

## Available Endpoints

### Jobs

- `GET /jobs` - Get all jobs
- `GET /jobs/{id}` - Get job by ID
- `GET /jobs/search?q=query` - Search jobs
- `GET /jobs/source/{source}` - Filter by source (greenhouse, lever, workable)
- `GET /jobs/company/{company}` - Filter by company

### Scraping

- `POST /scrape` - Trigger manual scraping
- `GET /scrape/status` - Get scraping status

### Notifications

- `POST /notifications/subscribe` - Subscribe to email notifications
- `POST /notifications/unsubscribe` - Unsubscribe from notifications

### Health

- `GET /health` - Check API status

---

## npm Scripts

```bash
npm start              # Start Express API server (port 3000)
npm run start:offline  # Start Serverless offline (port 3002)
npm run start:kill     # Kill old processes + start fresh
npm run stop           # Stop the server
npm run deploy         # Deploy to AWS Lambda
```

---

## Project Structure

```
backend/
├── src/
│   ├── api/
│   │   ├── handlers.js         ✨ NEW - API endpoint handlers
│   │   └── (api utilities)
│   ├── scrapers/
│   │   ├── greenhouse.js
│   │   ├── lever.js
│   │   └── workable.js
│   ├── services/
│   │   ├── db.js
│   │   ├── notify.js
│   │   └── hash.js
│   ├── handler.js              📝 Updated - Lambda handler
│   └── (other files)
├── server.js                   ✨ NEW - Express API server
├── serverless.yml              📝 Updated - HTTP endpoints added
├── package.json                📝 Updated - Express/CORS added
├── API_DOCUMENTATION.md        ✨ NEW - Full API docs
└── (other config files)
```

---

## How It Works

### Development Flow

```
1. Frontend (React)              Frontend needs data
        |
        v
   Makes HTTP request
   GET /jobs
        |
        v
2. Express API Server (Node.js)  Receives request
        |
        v
   Handler processes request
   Calls db.getAllJobs()
        |
        v
3. Database (DynamoDB)           Returns job data
        |
        v
   Response sent back
        |
        v
4. Frontend (React)              Renders jobs on page
```

### Production Flow (AWS)

```
1. CloudFront (CDN)             Frontend assets cached
        |
        v
2. API Gateway (REST)           Routes to Lambda functions
        |
        v
3. Lambda Functions             Execute handlers
        |
        v
4. DynamoDB (Database)          Stores/retrieves data
```

---

## Configuration

### Local Development

The API uses these defaults:

- **Port:** 3000
- **Host:** localhost
- **Database:** Local DynamoDB or AWS (configured via environment)

### Production (AWS)

Environment variables in `serverless.yml`:

```yaml
environment:
  JOBS_TABLE: jobs-table
  NOTIFICATION_EMAIL: your-email@example.com
```

---

## Running Both Backend and Frontend

### Terminal 1 - Backend API

```bash
cd backend
npm start

# Output:
# Job Tracker API Server
# Listening on port: 3000
```

### Terminal 2 - Frontend

```bash
cd frontend
npm start

# Output:
# Compiled successfully!
# Localhost: http://localhost:3000
```

### Access the Application

- **Frontend:** http://localhost:3000 (React app)
- **API:** http://localhost:3000 (Node.js server)

**Note:** Frontend and API both on port 3000! React dev server proxies API calls.

---

## Testing the API

### Test in Browser

```
http://localhost:3000/health
```

Should return:

```json
{
  "status": "ok",
  "timestamp": "2026-02-23T15:30:00.000Z"
}
```

### Test with cURL

```bash
# Get all jobs
curl http://localhost:3000/jobs

# Search
curl "http://localhost:3000/jobs/search?q=React"

# Trigger scraping
curl -X POST http://localhost:3000/scrape
```

### Test with Postman

1. Create new collection
2. Import endpoints
3. Set base URL to `http://localhost:3000`
4. Test each endpoint

---

## Stopping the Servers

### Stop Backend

```bash
npm run stop
```

Or press `Ctrl+C` in the backend terminal

### Stop Frontend

Press `Ctrl+C` in the frontend terminal

---

## Troubleshooting

### Port 3000 Already in Use

```bash
# Kill any process on port 3000
lsof -ti:3000 | xargs kill -9

# Start fresh
npm start
```

### Frontend Can't Connect to API

Check:

1. Backend is running on port 3000
2. Check browser console for errors
3. Verify `frontend/src/services/api.js` has correct API URL

### Database Connection Issues

Ensure DynamoDB is:

- Running locally, OR
- AWS credentials configured

### CORS Errors

The API has CORS enabled. If you see CORS errors:

1. Check backend is running
2. Check `serverless.yml` has `cors: true`
3. Restart both servers

---

## API Endpoints Summary

| Method | Path                       | Description         |
| ------ | -------------------------- | ------------------- |
| GET    | /health                    | Health check        |
| GET    | /jobs                      | Get all jobs        |
| GET    | /jobs/:id                  | Get job by ID       |
| GET    | /jobs/search               | Search jobs         |
| GET    | /jobs/source/:source       | Filter by source    |
| GET    | /jobs/company/:company     | Filter by company   |
| POST   | /scrape                    | Trigger scraping    |
| GET    | /scrape/status             | Get scraping status |
| POST   | /notifications/subscribe   | Subscribe to emails |
| POST   | /notifications/unsubscribe | Unsubscribe         |

---

## What's Next?

### Database Persistence (TODO)

- [ ] Save subscriptions to database
- [ ] Track scraping history
- [ ] Store job views/favorites

### Authentication (TODO)

- [ ] JWT authentication
- [ ] User accounts
- [ ] Saved searches

### Features (TODO)

- [ ] Email notifications
- [ ] Webhook support
- [ ] Advanced filtering
- [ ] Analytics

---

## Documentation

- **API Docs:** [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- **Port Management:** [PORT_MANAGEMENT.md](./PORT_MANAGEMENT.md)
- **Quick Start:** [QUICK_START.md](./QUICK_START.md)

---

## Support

For issues:

1. Check logs in terminal
2. Review [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
3. Check [PORT_MANAGEMENT.md](./PORT_MANAGEMENT.md) for port issues

---

✅ **Backend is ready for frontend!**

Start both servers and begin developing! 🚀
