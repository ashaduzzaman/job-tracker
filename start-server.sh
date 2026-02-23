#!/bin/bash

# Job Tracker Backend Server Manager
# This script helps manage the serverless offline server

set -e

PORT=${SERVERLESS_PORT:=3002}
HELP_TEXT="
Job Tracker Backend Server Manager

Usage:
  ./start-server.sh [command] [options]

Commands:
  start           Start the server (default)
  stop            Stop the server
  restart         Stop and start the server
  kill            Force kill the process on port $PORT
  status          Check if server is running
  
Examples:
  ./start-server.sh start
  ./start-server.sh stop
  ./start-server.sh restart
  SERVERLESS_PORT=3003 ./start-server.sh start
"

# Function to check if port is in use
check_port() {
  if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    return 0
  else
    return 1
  fi
}

# Function to get PID using the port
get_pid() {
  lsof -ti:$PORT 2>/dev/null || echo ""
}

# Function to kill process on port
kill_process() {
  if check_port; then
    PID=$(get_pid)
    echo "🔴 Killing process (PID: $PID) on port $PORT..."
    lsof -ti:$PORT | xargs kill -9 2>/dev/null || true
    sleep 1
    if check_port; then
      echo "❌ Failed to kill process on port $PORT"
      return 1
    else
      echo "✅ Process killed successfully"
      return 0
    fi
  else
    echo "✅ Port $PORT is free"
    return 0
  fi
}

# Function to start server
start_server() {
  echo "🚀 Starting Job Tracker Backend Server..."
  echo "📍 Port: $PORT"
  
  if check_port; then
    echo "⚠️  Port $PORT is already in use!"
    PID=$(get_pid)
    echo "   Process ID: $PID"
    read -p "   Kill existing process? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
      kill_process
    else
      echo "❌ Aborted. Please close the existing process manually."
      exit 1
    fi
  fi
  
  export SERVERLESS_PORT=$PORT
  echo ""
  echo "📦 Starting serverless offline..."
  npm start
}

# Function to show status
show_status() {
  if check_port; then
    PID=$(get_pid)
    echo "✅ Server is running on port $PORT (PID: $PID)"
  else
    echo "⛔ Server is not running on port $PORT"
  fi
}

# Main logic
case "${1:-start}" in
  start)
    start_server
    ;;
  stop)
    kill_process
    ;;
  restart)
    kill_process
    sleep 1
    start_server
    ;;
  kill)
    kill_process
    ;;
  status)
    show_status
    ;;
  help|-h|--help)
    echo "$HELP_TEXT"
    ;;
  *)
    echo "Unknown command: $1"
    echo "$HELP_TEXT"
    exit 1
    ;;
esac
