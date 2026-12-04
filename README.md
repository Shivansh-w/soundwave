# Soundwave

A full-stack music streaming web application where listeners can browse and play tracks and albums, and artists can upload audio tracks and curate albums.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router 7, TanStack Query, TanStack Table, TanStack Virtual, Zustand, Axios
- **Backend:** Node.js, Express 5, MongoDB (Mongoose), JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `multer`
- **Media Storage:** ImageKit

## Project Structure

```text
soundwave/
├── backend/          # Express API, MongoDB models, auth & ImageKit upload services
└── react-frontend/   # Vite + React + TypeScript client
```

## Prerequisites

- Node.js (v18+ recommended)
- MongoDB instance (local or Atlas)
- ImageKit account (for audio file uploads)

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
CLIENT_URL=http://localhost:5173
```

### Frontend (`react-frontend/.env`)

```env
VITE_API_URL=http://localhost:3000
```

## Getting Started

### 1. Start the Backend

```bash
cd backend
npm install
npm run dev
```

The API server runs on `http://localhost:3000` by default.

### 2. Start the Frontend

```bash
cd react-frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173`.

## API Endpoints

### Auth (`/api/auth`)
- `POST /register` — Register a new `user` or `artist`
- `POST /login` — Sign in with username or email (sets auth cookie)
- `POST /logout` — Clear auth cookie

### Music & Albums (`/api/music`)
- `GET /` — List all tracks (authenticated)
- `POST /upload` — Upload an audio track (`artist` role required, `multipart/form-data` field `music`)
- `GET /album` — List all albums (authenticated)
- `GET /albums/:albumId` — Get album details and tracks (authenticated)
- `POST /album` — Create an album from existing tracks

## Roadmap

- Playlists & liked tracks
- Next/previous track queue controls in the audio player
- Album cover art & track metadata editing
- Server-side pagination & search