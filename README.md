# MERN Real-Time Tic-Tac-Toe Platform

A full-stack multiplayer Tic-Tac-Toe platform with React, Tailwind CSS, Express, MongoDB, JWT auth, and Socket.io.

## Features

- JWT signup/login
- Join game rooms by room ID
- Real-time Tic-Tac-Toe moves with server-side validation
- Player assignment, spectator support, restart flow, and room chat
- Match history stored in MongoDB
- Leaderboard sorted by wins

## Local Setup

### 1. Backend

```bash
cd server
npm install
copy .env.example .env
npm run dev
```

Set `MONGO_URI` in `server/.env`. The API runs on `http://localhost:5000`.

### 2. Frontend

```bash
cd client
npm install
copy .env.example .env
npm run dev
```

The React app runs on `http://localhost:5173`.

## Deployment

- Deploy `client` to Vercel. Set `VITE_API_URL` to your deployed backend URL.
- Deploy `server` to Render or Railway. Set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL`.

## API Endpoints

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/leaderboard`
- `GET /api/matches/me`
- `GET /api/matches/room/:roomId`

## Environment Variables

Backend:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/tictactoe_platform
JWT_SECRET=change-me
CLIENT_URL=http://localhost:5173
```

Frontend:

```env
VITE_API_URL=http://localhost:5000
```
