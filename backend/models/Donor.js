const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  bloodGroup: { 
    type: String, 
    required: true, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] 
  },
  phone: { type: String, required: true },
  // location is for the Geo-spatial "Nearby" logic
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  isAvailable: { type: Boolean, default: true },
}, { timestamps: true });

// This index is what makes the "Nearby Donor" search possible
donorSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Donor', donorSchema);