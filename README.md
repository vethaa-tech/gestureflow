# GestureFlow

A MERN web app that controls a virtual cursor in the browser using webcam hand gestures.

## Features
Cursor move, pinch click, pinch-and-hold drag, two-finger scroll, fist pause, dashboard, session history, settings.

## Tech Stack
React (Vite), Node.js, Express, MongoDB, MediaPipe Hands

## Setup
Needs Node.js, MongoDB, a webcam and internet.

Create `server/.env`:

    PORT=5000
    MONGO_URI=mongodb://127.0.0.1:27017/gestureflow

Run each in its own terminal:

    cd server && npm install && npm run dev
    cd client && npm install && npm run dev

Open http://localhost:5173

## API
- POST, GET /api/sessions
- PUT /api/sessions/:id/end
- POST /api/gestures, GET /api/gestures/recent
- GET /api/stats
- GET, PUT /api/settings

## Manual Testing
Cursor move, click, drag, list scroll, fist pause, dashboard stats and invalid ID validation worked.

## Limitations
Works only inside this web page. Needs good lighting. Click accuracy depends on hand position