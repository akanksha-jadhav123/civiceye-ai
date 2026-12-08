const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    },
  });

  // Authenticate socket connections using JWT
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 User connected to socket: ${socket.user.sub}`);
    
    // Join a personal room based on User ID
    socket.join(`user:${socket.user.sub}`);
    
    // If admin, join the admin room for global updates
    if (socket.user.role === 'ADMIN') {
      socket.join('admins');
    }

    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.user.sub}`);
    });
  });
}

function getIo() {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}

module.exports = { initSocket, getIo };