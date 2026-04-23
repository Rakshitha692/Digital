// Socket.IO configuration
const setupSocket = (io) => {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Join a service room for queue updates
    socket.on('joinService', (serviceId) => {
      socket.join(serviceId);
      console.log(`Socket ${socket.id} joined service ${serviceId}`);
    });

    // Leave a service room
    socket.on('leaveService', (serviceId) => {
      socket.leave(serviceId);
      console.log(`Socket ${socket.id} left service ${serviceId}`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
};

module.exports = setupSocket;
