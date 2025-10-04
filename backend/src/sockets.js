const jwt = require('jsonwebtoken');
const User = require('./models/User');
const PrivateMessage = require('./models/PrivateMessage');

module.exports = (io) => {
  // Map of userId -> socket.id (for single-socket-per-user demo)
  const userSockets = new Map();

  io.on('connection', (socket) => {
    console.log('socket connected:', socket.id);

    // Client should send 'authenticate' with their JWT after connecting
    socket.on('authenticate', async (token) => {
      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(payload.id).select('_id username');
        if (user) {
          socket.userId = user._id.toString();
          userSockets.set(socket.userId, socket.id);
          console.log('authenticated socket', socket.id, 'user', socket.userId);
        }
      } catch (err) {
        console.log('socket auth failed', err && err.message);
      }
    });

    socket.on('join-room', (roomId) => {
      socket.join(roomId);
    });

    socket.on('chat-message', (payload) => {
      // payload: { toRoom, message, fromUser }
      if (payload.toRoom) {
        io.to(payload.toRoom).emit('chat-message', payload);
      } else {
        io.emit('chat-message', payload);
      }
    });

    // Private message: payload { toUserId, message }
    socket.on('private-message', async (payload) => {
      // ensure sender is authenticated
      if (!socket.userId) return socket.emit('error', { error: 'unauthenticated' });
      const from = socket.userId;
      const to = payload.toUserId;
      const messageText = payload.message || '';
      // persist
      try {
        const pm = new PrivateMessage({ from, to, message: messageText });
        await pm.save();
        await pm.populate('from', 'username avatarUrl').populate('to', 'username avatarUrl');
        // emit to both parties
        const toSocket = userSockets.get(to);
        const out = { _id: pm._id, from: pm.from, to: pm.to, message: pm.message, createdAt: pm.createdAt };
        if (toSocket) io.to(toSocket).emit('private-message', out);
        // echo back to sender socket
        socket.emit('private-message', out);
      } catch (err) {
        console.error('save private message error', err);
      }
    });

    // Call signaling: call-user -> server forwards to target user socket
    socket.on('call-user', (payload) => {
      // payload: { toUserId, fromUserId, offer }
      const toSocket = userSockets.get(payload.toUserId);
      if (toSocket) {
        io.to(toSocket).emit('incoming-call', { fromUserId: payload.fromUserId, offer: payload.offer });
      }
    });

    socket.on('answer-call', (payload) => {
      // payload: { toUserId, answer }
      const toSocket = userSockets.get(payload.toUserId);
      if (toSocket) {
        io.to(toSocket).emit('call-answered', { fromUserId: socket.userId, answer: payload.answer });
      }
    });

    socket.on('call-ice-candidate', (payload) => {
      // payload: { toUserId, candidate }
      const toSocket = userSockets.get(payload.toUserId);
      if (toSocket) {
        io.to(toSocket).emit('call-ice-candidate', { fromUserId: socket.userId, candidate: payload.candidate });
      }
    });

    socket.on('webrtc-offer', (payload) => { io.to(payload.to).emit('webrtc-offer', payload); });
    socket.on('webrtc-answer', (payload) => { io.to(payload.to).emit('webrtc-answer', payload); });
    socket.on('webrtc-ice', (payload) => { io.to(payload.to).emit('webrtc-ice', payload); });

    socket.on('disconnect', () => {
      if (socket.userId) userSockets.delete(socket.userId);
      console.log('socket disconnected', socket.id);
    });
  });
};
