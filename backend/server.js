const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const donorRoutes = require('./routes/donorRoutes');
const app = express();
const server = http.createServer(app);
const emergencyRoutes = require('./routes/emergencyRoutes');

// Initialize Socket.io with CORS for Web and Mobile
const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/donors', donorRoutes);
app.use('/api/emergency', emergencyRoutes);

// Health Check Route
app.get('/', (req, res) => {
  res.status(200).json({ message: "Blood Emergency API is live!" });
});

// Real-time Socket Logic
io.on('connection', (socket) => {
  console.log('User Connected:', socket.id);

  // When a hospital sends an emergency
  socket.on('send_emergency', (data) => {
    console.log('New Emergency Alert:', data);
    // Broadcast to all nearby donors
    socket.broadcast.emit('receive_emergency', data);
  });

  socket.on('disconnect', () => {
    console.log('User Disconnected');
  });
});

// Database Connection
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => console.error('❌ DB Connection Error:', err));