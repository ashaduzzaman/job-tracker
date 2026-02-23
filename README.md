# Job Tracker Scraper

A serverless Node.js service that scrapes job postings from Greenhouse, Lever, and Workable platforms.

## Project Structure

```
job-tracker/
├── src/
│   ├── scrapers/
│   │   ├── greenhouse.js
│   │   ├── lever.js
│   │   └── workable.js
│   ├── services/
│   │   ├── db.js
│   │   ├── notify.js
│   │   └── hash.js
│   └── handler.js
├── serverless.yml
└── package.json
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

## Development

### Starting the Server

**Option 1: Using npm scripts (Recommended)**

```bash
# Start fresh (kills existing process first)
npm run start:kill

# Regular start
npm start

# Stop the server
npm run stop
```

**Option 2: Using helper scripts**

macOS/Linux:

```bash
./start-server.sh start
./start-server.sh stop
./start-server.sh restart
./start-server.sh status
```

Windows:

```cmd
start-server.bat start
start-server.bat stop
start-server.bat restart
start-server.bat status
```

**Option 3: Custom port**

```bash
SERVERLESS_PORT=3003 npm start
```

### Port Management

If you encounter "EADDRINUSE: address already in use ::1:3002", use:

```bash
# Quick fix
npm run stop

# Or manually
lsof -ti:3002 | xargs kill -9
```

See [PORT_MANAGEMENT.md](./PORT_MANAGEMENT.md) for detailed troubleshooting.

### Server Configuration

Update `serverless.yml` with:

- AWS region
- DynamoDB table name
- Notification email
- Company IDs for scraping

## Local Development

Run locally with serverless offline:

```bash
npm start
```

## Deployment

Deploy to AWS Lambda:

```bash
npm run deploy
```

AWS Prerequisites:

- AWS CLI configured with credentials
- IAM permissions for Lambda, DynamoDB, and SES
- Update `serverless.yml` with your AWS settings

## How it Works

- The service runs on a schedule (every hour by default)
- Scrapes job postings from configured companies on Greenhouse, Lever, and Workable
- Saves new jobs to DynamoDB
- Sends email notifications for new jobs via AWS SES

## Customization

- Add more scrapers in `src/scrapers/`
- Modify notification logic in `src/services/notify.js`
- Adjust database operations in `src/services/db.js`
- Update company list in `src/handler.js`

## Important Notes

- Scraping may violate terms of service; always check and use responsibly
- Consider implementing rate limiting and rotating user agents to avoid being blocked
- AWS SDK v2 is used; consider upgrading to v3 for new projects
- Ensure AWS SES is configured for your email domain
