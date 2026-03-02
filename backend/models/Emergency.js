const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  hospitalName: { type: String, required: true },
  bloodGroupRequired: { 
    type: String, 
    required: true, 
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] 
  },
  urgencyLevel: { 
    type: String, 
    enum: ['High', 'Medium', 'Low'], 
    default: 'High' 
  },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], required: true } // [longitude, latitude]
  },
  status: { type: String, default: 'Pending' }
}, { timestamps: true });

// Indexing for location-based searching
emergencySchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Emergency', emergencySchema);