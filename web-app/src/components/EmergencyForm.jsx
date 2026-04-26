import React, { useState } from 'react';
import { socket } from '../config/api'; // Updated to your export style
import MapPicker from './MapPicker';

const EmergencyForm = () => {
  const [formData, setFormData] = useState({
    hospitalName: '',
    bloodGroupRequired: 'O+',
    urgencyLevel: 'High',
    latitude: '',
    longitude: ''
  });

  const handleGetLocation = (e) => {
    e.preventDefault();
    if (!navigator.geolocation) return alert("Browser doesn't support geolocation");
    navigator.geolocation.getCurrentPosition(
      (pos) => setFormData({ ...formData, latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      (err) => alert("Allow location permissions to auto-fill.")
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.latitude === '') return alert("Please drop a pin on the map!");

    // Emit event using the shared socket instance
    socket.emit('new_emergency', formData);

    setFormData({
      hospitalName: '',
      bloodGroupRequired: 'O+',
      urgencyLevel: 'High',
      latitude: '',
      longitude: ''
    });
  };

  return (
    <div>
      <h3 style={{ color: '#ee0e0eff' }}>🚨 Request Blood Emergency</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input 
          type="text" 
          placeholder="Hospital Name" 
          value={formData.hospitalName} 
          onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })} 
          required 
        />

        <select 
          value={formData.bloodGroupRequired} 
          onChange={(e) => setFormData({ ...formData, bloodGroupRequired: e.target.value })}
        >
          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
            <option key={bg} value={bg}>Need: {bg}</option>
          ))}
        </select>

        <select 
          value={formData.urgencyLevel} 
          onChange={(e) => setFormData({ ...formData, urgencyLevel: e.target.value })}
        >
          <option value="High">High Urgency</option>
          <option value="Medium">Medium Urgency</option>
          <option value="Low">Low Urgency</option>
        </select>

        <p style={{ margin: '5px 0 0 0', fontSize: '14px', fontWeight: 'bold' }}>📍 Click the map to set location:</p>
        <MapPicker
          position={{ latitude: formData.latitude, longitude: formData.longitude }}
          setPosition={(coords) => setFormData({ ...formData, latitude: coords.latitude, longitude: coords.longitude })}
        />

        <button onClick={handleGetLocation} style={{ backgroundColor: '#3b82f6', marginTop: '0' }}>
          🎯 Or Auto-Detect My Location
        </button>

        <button type="submit" style={{ marginTop: '10px' }}>Broadcast Emergency</button>
      </form>
    </div>
  );
};

export default EmergencyForm;