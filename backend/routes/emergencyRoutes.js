const express = require('express');
const router = express.Router();
const Emergency = require('../models/Emergency');
const Donor = require('../models/Donor'); // 1. Import Donor model

// GET route to fetch all active emergencies
router.get('/all', async (req, res) => {
  try {
    const emergencies = await Emergency.find().sort({ createdAt: -1 });
    res.status(200).json(emergencies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST route to request blood AND find matches
router.post('/request', async (req, res) => {
  try {
    const { hospitalName, bloodGroupRequired, latitude, longitude, urgencyLevel } = req.body;

    // 1. Save the Emergency
    const newEmergency = new Emergency({
      hospitalName,
      bloodGroupRequired,
      urgencyLevel,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude]
      }
    });
    await newEmergency.save();

    // 2. THE MATCHING ENGINE: Find nearby available donors (e.g., within 10km)
    const maxDistanceInMeters = 10000; // 10 km
    
    const matchedDonors = await Donor.find({
      bloodGroup: bloodGroupRequired, // Must match the requested blood type
      isAvailable: true,              // Must be marked as available
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          $maxDistance: maxDistanceInMeters
        }
      }
    });

    // For now, we'll just log them to the backend terminal
    console.log(`🚨 MATCH MAKER: Found ${matchedDonors.length} nearby donors for ${hospitalName}!`);
    if (matchedDonors.length > 0) {
      console.log("Donors to alert:", matchedDonors.map(d => d.name).join(', '));
    }

    res.status(201).json({ 
      message: `Emergency Broadcasted! Found ${matchedDonors.length} nearby donors.`, 
      emergency: newEmergency,
      matchedCount: matchedDonors.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;