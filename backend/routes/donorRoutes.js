const express = require('express');
const router = express.Router();
const Donor = require('../models/Donor');

// POST route to register a new donor
router.post('/register', async (req, res) => {
  try {
    const { name, bloodGroup, phone, latitude, longitude } = req.body;

    const newDonor = new Donor({
      name,
      bloodGroup,
      phone,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude] // Longitude first in GeoJSON
      }
    });

    await newDonor.save();
    res.status(201).json({ message: "Donor Registered successfully!", donor: newDonor });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;