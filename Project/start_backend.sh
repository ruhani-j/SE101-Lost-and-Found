#!/bin/bash

# Script to start backend server
# Automatically kills any process using port 5000 first

echo "🔍 Checking for processes on port 5000..."

# Find and kill any process using port 5000
PID=$(lsof -ti:5000 2>/dev/null)
if [ ! -z "$PID" ]; then
    echo "⚠️  Found process $PID using port 5000. Killing it..."
    kill -9 $PID 2>/dev/null
    sleep 1
    echo "✅ Port 5000 is now free"
else
    echo "✅ Port 5000 is free"
fi

# Navigate to src directory
cd "$(dirname "$0")/src"

# Check if virtual environment exists
if [ ! -d "../venv" ]; then
    echo "📦 Creating virtual environment..."
    cd ..
    python3 -m venv venv
    cd src
fi

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source ../venv/bin/activate

# Install dependencies if needed
if [ ! -f "../.deps_installed" ]; then
    echo "📥 Installing dependencies..."
    pip install -r ../requirements.txt > /dev/null 2>&1
    touch ../.deps_installed
fi

# Start the Flask app
echo "🚀 Starting Flask backend server..."
echo ""
python3 app.py

