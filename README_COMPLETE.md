# Comfortk Social — Complete Bundle

This bundle contains a full-stack starter for **Comfortk Social**, combining frontend and backend in one repository.

Structure:
- backend/      — Node.js + Express backend (MongoDB, JWT, Socket.io)
- frontend/     — React + Vite frontend (Tailwind)
- docker-compose.yml — Compose file to run MongoDB, backend, frontend
- README_COMPLETE.md — this file

Features included:
- Username-based social platform with required profile picture on signup
- Feed: create/read posts with images
- Real-time chat (Socket.io) and private 1:1 messaging (persisted)
- One-on-one voice/video calls using WebRTC (signaling via Socket.io)
- Refresh-token authentication: access tokens (in-memory) + refresh tokens (HTTP-only cookie)
- Basic security middlewares (helmet, rate-limiter)
- Dockerfiles and docker-compose for easy local deployment

Quick start (local, using Docker Compose)
1. Copy backend/.env.example -> backend/.env and set at least JWT_SECRET and MONGO_URI if needed.
2. From this folder, run:
   ```bash
   docker compose up --build
   ```
3. Frontend will be served via nginx on port 5173 (http://localhost:5173)
   Backend API at http://localhost:5000

Quick start (manual, without Docker)
1. Start MongoDB (e.g., `mongod` or MongoDB Atlas)
2. Backend:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```
3. Frontend:
   ```bash
   cd frontend
   npm install
   echo 'VITE_API_BASE=http://localhost:5000/api' > .env
   echo 'VITE_SOCKET_URL=http://localhost:5000' >> .env
   npm run dev
   ```

Notes & next steps:
- For production, serve over HTTPS and set the refresh cookie with `secure: true`.
- Configure TURN (coturn) for reliable WebRTC in NAT environments.
- Consider using an SFU for multi-party video calls (Jitsi, mediasoup, Janus).
- Move uploads to S3 or similar in production.

If you want, I can now:
- produce a single `setup.sh` that installs dependencies and starts both services without Docker,
- create example coturn Docker config and show how to wire ICE servers into the frontend,
- or deploy this stack to a VPS with HTTPS (I'll provide exact commands).