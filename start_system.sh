#!/bin/bash

# Glass Muse System Startup Script
# This script starts both the backend server and frontend application

echo "🚀 Starting Glass Muse Instagram Caption Generator..."
echo "=================================================="

# Function to cleanup background processes
cleanup() {
    echo ""
    echo "🛑 Shutting down Glass Muse..."
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
        echo "✅ Backend server stopped"
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
        echo "✅ Frontend stopped"
    fi
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Check if Python 3 is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8+ first."
    exit 1
fi

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

echo "✅ Python 3 and Node.js are available"

# Start backend server
echo ""
echo "🔧 Starting backend server..."
cd backend

# Make startup script executable
chmod +x start_server.sh

# Start backend in background
./start_server.sh &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 5

# Check if backend is running
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "❌ Failed to start backend server"
    exit 1
fi

echo "✅ Backend server started (PID: $BACKEND_PID)"
echo "   Backend URL: http://localhost:5000"

# Go back to root directory
cd ..

# Start frontend
echo ""
echo "🎨 Starting frontend application..."
npm install
npm run dev &
FRONTEND_PID=$!

# Wait a moment for frontend to start
sleep 10

# Check if frontend is running
if ! kill -0 $FRONTEND_PID 2>/dev/null; then
    echo "❌ Failed to start frontend application"
    cleanup
    exit 1
fi

echo "✅ Frontend application started (PID: $FRONTEND_PID)"
echo "   Frontend URL: http://localhost:5173"

echo ""
echo "🎉 Glass Muse is now running!"
echo "=============================="
echo "📱 Frontend: http://localhost:5173"
echo "🔧 Backend:  http://localhost:5000"
echo ""
echo "📋 Next steps:"
echo "1. Open http://localhost:5173 in your browser"
echo "2. Upload your Instagram data export ZIP file"
echo "3. Review and select posts for training"
echo "4. Start federated learning training"
echo "5. Generate personalized captions"
echo ""
echo "Press Ctrl+C to stop the system"

# Wait for user to stop the system
wait

