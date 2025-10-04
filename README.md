

## Improvements added for reliability & production readiness

- Private 1:1 messages are now persisted (`backend/src/models/PrivateMessage.js`) and available via `/api/messages/private/:userId` (requires auth).
- Socket.io now requires clients to emit `authenticate` with their JWT after connecting; sockets will reject unauthenticated private messages.
- Basic security middlewares added: `helmet` and `express-rate-limit` to reduce common web vulnerabilities and brute-force attempts.
- Dockerfiles for backend and frontend and a `docker-compose.yml` to run MongoDB + backend + frontend together for testing/deployment.
- Message persistence enables chat history and server-side timestamps.
- NOTE: For production calls, configure a TURN server and run the app over HTTPS; see below for quick pointers.

### Quick Docker compose (dev) example
1. Copy `backend/.env.example` to `backend/.env` and set `JWT_SECRET`.
2. `docker compose up --build`

### Next recommendations to make it even more production-ready
- Add refresh tokens and secure cookie handling for auth (we can add that next).
- Move file uploads to S3 or other object storage and serve via CDN.
- Harden validation (use Joi/zod) and add tests.
- Configure a TURN server (coturn) and wire credentials into the frontend RTCPeerConnection.
- Use HTTPS and a reverse proxy (nginx) in front of the services when deploying to production.
