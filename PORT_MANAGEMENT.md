# Port Management & Troubleshooting Guide

## Problem: "EADDRINUSE: address already in use ::1:3002"

This error occurs when the serverless offline server is still running or there's a lingering Node.js process on port 3002.

## Solutions

### Solution 1: Using npm Scripts (Recommended)

Update your workflow to use the new npm scripts:

```bash
# Kill any existing process on port 3002 and start fresh
npm run start:kill

# Stop the server
npm run stop

# Check your credentials/setup
npm run test
```

**Available npm Scripts:**

- `npm start` - Start the server normally
- `npm run start:kill` - Kill any process on port 3002/3003, then start
- `npm run stop` - Kill the server process
- `npm run deploy` - Deploy to AWS Lambda

### Solution 2: Using Helper Scripts (macOS/Linux)

```bash
# Start the server
./start-server.sh start

# Stop the server
./start-server.sh stop

# Restart the server
./start-server.sh restart

# Check server status
./start-server.sh status

# Get help
./start-server.sh help
```

**Custom Port:**

```bash
SERVERLESS_PORT=3003 ./start-server.sh start
```

### Solution 3: Using Batch File (Windows)

```cmd
# Start the server
start-server.bat start

# Stop the server
start-server.bat stop

# Restart the server
start-server.bat restart

# Check server status
start-server.bat status
```

### Solution 4: Manual Port Cleanup

**macOS/Linux:**

```bash
# Find process on port 3002
lsof -i :3002

# Kill process by port
lsof -ti:3002 | xargs kill -9

# Kill process by PID
kill -9 <PID>

# Alternative: fuser
fuser -k 3002/tcp
```

**Windows:**

```cmd
# Find process on port 3002
netstat -aon | findstr :3002

# Kill by PID
taskkill /PID <PID> /F

# Kill by port name
for /f "tokens=5" %a in ('netstat -aon ^| findstr :3002') do taskkill /PID %a /F
```

### Solution 5: Use a Different Port

If port 3002 is problematic, use a different port:

```bash
# Try port 3003
SERVERLESS_PORT=3003 npm start

# Try port 8000
SERVERLESS_PORT=8000 npm start
```

## Permanent Solutions

### Update package.json Scripts

Already done! Your `package.json` now includes:

```json
{
  "scripts": {
    "start": "serverless offline",
    "start:kill": "lsof -ti:3002,3003 | xargs kill -9 2>/dev/null; npm start",
    "stop": "lsof -ti:3002,3003 | xargs kill -9 2>/dev/null || echo 'No process found'",
    "deploy": "serverless deploy"
  }
}
```

### Use PM2 for Process Management

Install PM2:

```bash
npm install -g pm2
```

Start server with PM2:

```bash
# Start
pm2 start "npm start" --name job-tracker-backend

# Stop
pm2 stop job-tracker-backend

# Restart
pm2 restart job-tracker-backend

# Kill all
pm2 kill
```

### Configure IDEs

**VS Code:** Add to `.vscode/launch.json`

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Serverless Offline",
      "program": "${workspaceFolder}/backend/node_modules/.bin/serverless",
      "args": ["offline"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

## Quick Reference

| Task           | Command                          |
| -------------- | -------------------------------- |
| Start fresh    | `npm run start:kill`             |
| Stop server    | `npm run stop`                   |
| Kill port 3002 | `lsof -ti:3002 \| xargs kill -9` |
| Kill by PID    | `kill -9 <PID>`                  |
| Find process   | `lsof -i :3002`                  |
| Use alt port   | `SERVERLESS_PORT=3003 npm start` |
| Start (helper) | `./start-server.sh start`        |
| Stop (helper)  | `./start-server.sh stop`         |

## Prevention Tips

1. **Always use `npm run stop`** before closing the terminal
2. **Use the helper scripts** (`./start-server.sh` or `start-server.bat`)
3. **Check status before starting** with `npm run stop` first
4. **Use keyboard shortcut** in VS Code: `Ctrl+C` to properly stop the server
5. **Consider PM2** for production-like management
6. **Monitor ports regularly** during development

## Debugging

To see which process is actually using the port:

```bash
# macOS/Linux
lsof -i :3002 -S

# Windows
netstat -aon | findstr :3002
netstat -ano | more
```

## Environment Variables

Configure in `.env` (macOS/Linux) or set before running:

```bash
# Use port 3003 instead of 3002
SERVERLESS_PORT=3003 npm start

# Disable Docker locally
DOCKER_ENABLED=false npm start
```

## Additional Notes

- The server runs on `http://localhost:3002` by default
- Lambda functions are accessible via the serverless offline API
- Check `serverless.yml` for detailed configuration
- Logs will show in the terminal where the server was started

---

**If problems persist:**

1. Kill all Node processes: `killall node` (macOS/Linux)
2. Check system resources: Are you running multiple instances?
3. Restart your machine as a last resort
4. Check for other services on the same port
