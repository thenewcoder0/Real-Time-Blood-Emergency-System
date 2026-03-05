const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

// Middleware
app.use(express.json());
app.use(cors());

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/blood_emergency_db')
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch(err => console.log("❌ MongoDB Connection Error:", err));

// 1. Donor Schema with Geospatial Indexing
const donorSchema = new mongoose.Schema({
  name: String,
  bloodGroup: String,
  phone: String,
  location: {
    type: { type: String, default: 'Point' },
    coordinates: [Number] // [longitude, latitude]
  }
});
donorSchema.index({ location: '2dsphere' });
const Donor = mongoose.model('Donor', donorSchema);

// 2. Emergency Schema
const emergencySchema = new mongoose.Schema({
  hospitalName: String,
  bloodGroupRequired: String,
  urgencyLevel: String,
  latitude: Number,
  longitude: Number,
  status: { type: String, default: 'Pending' }, // Defaults to Pending
  createdAt: { type: Date, default: Date.now }
});
const Emergency = mongoose.model('Emergency', emergencySchema);

// --- REST API ENDPOINTS ---

app.get('/', (req, res) => {
  res.json({ message: "Blood Emergency Server is Running" });
});

// Register a new donor
app.post('/api/donors/register', async (req, res) => {
  try {
    const { name, bloodGroup, phone, latitude, longitude } = req.body;
    const newDonor = new Donor({
      name,
      bloodGroup,
      phone,
      location: { 
        type: "Point",
        coordinates: [parseFloat(longitude), parseFloat(latitude)] 
      }
    });
    await newDonor.save();
    res.status(201).json({ message: "Donor registered successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all active emergencies
app.get('/api/emergencies', async (req, res) => {
  try {
    const emergencies = await Emergency.find().sort({ createdAt: -1 }).limit(20);
    res.json(emergencies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * NEW: Resolve Emergency Endpoint
 * Marks an emergency as 'Resolved' and notifies everyone via Socket.io
 */
app.patch('/api/emergencies/:id/resolve', async (req, res) => {
  try {
    const updatedEmergency = await Emergency.findByIdAndUpdate(
      req.params.id,
      { status: 'Resolved' },
      { new: true } // Returns the modified document
    );

    if (!updatedEmergency) {
      return res.status(404).json({ error: "Emergency not found" });
    }

    // BROADCAST: Notify all clients so the UI updates to 'Resolved' instantly
    io.emit('emergency_resolved', updatedEmergency);

    res.json(updatedEmergency);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- REAL-TIME WEB SOCKETS ---

io.on('connection', (socket) => {
  console.log('⚡ User connected:', socket.id);

  socket.on('new_emergency', async (data) => {
    try {
      const lat = parseFloat(data.latitude);
      const lng = parseFloat(data.longitude);

      if (isNaN(lat) || isNaN(lng)) {
        throw new Error("Invalid coordinates received");
      }

      const newEmergency = new Emergency({
        ...data,
        latitude: lat,
        longitude: lng
      });
      await newEmergency.save();

      // PUBLIC BROADCAST: Update everyone's list
      io.emit('emergency_update', newEmergency);

      // GEOSPATIAL MATCHING
      const nearbyDonors = await Donor.find({
        location: {
          $near: {
            $geometry: { 
                type: "Point", 
                coordinates: [lng, lat] 
            },
            $maxDistance: 10000 
          }
        },
        bloodGroup: data.bloodGroupRequired
      });

      // PRIVATE RESPONSE: Send donor results back to requester
      socket.emit('emergency_match', {
        count: nearbyDonors.length,
        donors: nearbyDonors,
        bloodGroup: data.bloodGroupRequired
      });

      console.log(`🚨 Broadcasted ${data.bloodGroupRequired} for ${data.hospitalName}. Found ${nearbyDonors.length} donors.`);

    } catch (err) {
      console.error("❌ Error processing emergency:", err.message);
      socket.emit('error', { message: "Failed to process emergency: " + err.message });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});