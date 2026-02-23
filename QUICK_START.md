# Quick Reference Card - Port Management

## Fastest Solution (Copy & Paste)

```bash
cd backend
npm run start:kill    # Start fresh - kills old process if exists
```

---

## All Available Commands

| What           | Command                     | Platform    |
| -------------- | --------------------------- | ----------- |
| Start fresh    | `npm run start:kill`        | All         |
| Normal start   | `npm start`                 | All         |
| Stop server    | `npm run stop`              | All         |
| Deploy to AWS  | `npm run deploy`            | All         |
| Start & manage | `./start-server.sh start`   | macOS/Linux |
| Stop           | `./start-server.sh stop`    | macOS/Linux |
| Restart        | `./start-server.sh restart` | macOS/Linux |
| Check status   | `./start-server.sh status`  | macOS/Linux |
| Start & manage | `start-server.bat start`    | Windows     |
| Stop           | `start-server.bat stop`     | Windows     |
| Restart        | `start-server.bat restart`  | Windows     |
| Check status   | `start-server.bat status`   | Windows     |

---

## If Port Still Busy

### macOS/Linux:

```bash
# Find process
lsof -i :3002

# Kill it
lsof -ti:3002 | xargs kill -9

# Or
fuser -k 3002/tcp
```

### Windows:

```cmd
# Find process
netstat -aon | findstr :3002

# Kill by PID (replace 1234 with actual PID)
taskkill /PID 1234 /F
```

---

## Use Different Port

```bash
SERVERLESS_PORT=3003 npm start
```

---

## Check What's Running

```bash
# macOS/Linux
lsof -i :3002

# Windows
netstat -aon | findstr :3002
```

---

## Frontend (in separate terminal)

```bash
cd frontend
npm start
```

Runs on: **http://localhost:3000**

---

## Quick Troubleshooting

| Problem             | Solution                                       |
| ------------------- | ---------------------------------------------- |
| Port already in use | `npm run stop` then `npm start`                |
| Process won't die   | `npm run start:kill`                           |
| Still stuck         | Use helper script: `./start-server.sh restart` |
| Wrong port          | `SERVERLESS_PORT=3003 npm start`               |
| Permission denied   | `chmod +x start-server.sh`                     |

---

## Recommended Workflow

```bash
# Before starting - cleanup any old processes
npm run stop

# Start fresh
npm run start:kill

# When done - proper shutdown
npm run stop
```

---

**See `backend/PORT_MANAGEMENT.md` for detailed help**
