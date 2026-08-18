import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'chatflow_secret_dev';

export function setupSocketHandlers(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    try {
      socket.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { id, org_id, name } = socket.user;
    console.log(`Agent connected: ${name} (${id})`);

    // Join org room
    socket.join(`org_${org_id}`);

    // Join conversation room
    socket.on('join_conversation', (conversationId) => {
      socket.join(`conv_${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conv_${conversationId}`);
    });

    // Typing indicators
    socket.on('typing', ({ conversationId }) => {
      socket.to(`conv_${conversationId}`).emit('agent_typing', { agentName: name, conversationId });
    });

    socket.on('stop_typing', ({ conversationId }) => {
      socket.to(`conv_${conversationId}`).emit('agent_stop_typing', { conversationId });
    });

    socket.on('disconnect', () => {
      console.log(`Agent disconnected: ${name}`);
    });
  });
}
