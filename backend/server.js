require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const setupSocket = require('./config/socket');
const Service = require('./models/Service');

// Import routes
const authRoutes = require('./routes/auth');
const serviceRoutes = require('./routes/services');
const tokenRoutes = require('./routes/tokens');
const queueRoutes = require('./routes/queue');
const adminRoutes = require('./routes/admin');

// Import middleware
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Initialize app
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Connect to database and initialize services
const initializeServices = async () => {
  try {
    await connectDB();
    
    // Check if services exist, if not create default services
    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0) {
      console.log('Initializing default services...');
      await Service.insertMany([
        { name: 'Banking', code: 'B', currentTokenNumber: 0, currentServing: 0 },
        { name: 'Hospital', code: 'H', currentTokenNumber: 0, currentServing: 0 },
        { name: 'Support', code: 'S', currentTokenNumber: 0, currentServing: 0 }
      ]);
      console.log('Default services initialized successfully');
    }
  } catch (error) {
    console.error('Error initializing services:', error);
  }
};

// Setup Socket.IO
setupSocket(io);

// Make io accessible in routes
app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/token', tokenRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/admin', adminRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Digital Queue Management System API',
    version: '1.0.0'
  });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, async () => {
  await initializeServices();
  console.log(`Server running on port ${PORT}`);
});
