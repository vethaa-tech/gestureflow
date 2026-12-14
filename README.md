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

## Architecture
- **Frontend (React + Vite):** `useHandTracking.js` loads MediaPipe Hands from a CDN and reads webcam landmarks. `gestures.js` converts landmarks into gestures (move, pinch, two-finger scroll, fist). `VirtualMouse.jsx` drives the cursor, click, drag and scroll. `services/api.js` calls the backend.
- **Backend (Express):** routes -> controllers -> Mongoose models, with `errorHandler` and `validateObjectId` middleware.
- **Database (MongoDB):** Session, GestureActivity and Settings collections.
- **Flow:** webcam -> MediaPipe -> gesture detection -> cursor action -> session and activity saved through the API -> shown on Dashboard and Session History.

## Screenshots
![Dashboard](screenshots/dashboard.png)
![Session History](screenshots/history.png)
![Settings](screenshots/settings.png)
![GitHub repository](screenshots/github.png)

## AI-Assisted Development
- The app was built with help from Claude (code generation, debugging and step-by-step guidance). I ran, tested and fixed the project myself, for example loosening the pinch threshold (0.16 to 0.30) and adding page scrolling.
- **Code0:** I installed and signed in to the Code0 extension and used its Git Tree features: commit history, commit details, diff review and blame/file history on `VirtualMouse.jsx`. Code0 chat could not run because GitHub Copilot returned 403 for my account.

![Commit history](screenshots/code0-commit-history.png)
![Commit details](screenshots/code0-commit-details.png)
![Diff review](screenshots/code0-diff.png)
![Blame](screenshots/code0-blame.png)
![File history](screenshots/code0-file-history.png)