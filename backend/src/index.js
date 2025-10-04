require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const http = require('http');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const usersRoute = require('./routes/users');
const messagesRoute = require('./routes/messages');
const uploadsRoute = require('./routes/uploads');
const sockets = require('./sockets');

const app = express();
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server, { cors: { origin: '*' } });

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
// basic rate limiter
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use(limiter);
app.use(express.json());
app.use('/', uploadsRoute);
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', usersRoute);
app.use('/api/messages', messagesRoute);

sockets(io);

const PORT = process.env.PORT || 5000;
(async () => {
  await connectDB(process.env.MONGO_URI);
  server.listen(PORT, () => console.log('Server listening on', PORT));
})();
