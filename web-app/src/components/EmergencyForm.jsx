import React, { useState } from 'react';
import { api, socket } from '../config/api';
import MapPicker from './MapPicker'; // 1. Import the map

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(formData.latitude === '') return alert("Please drop a pin on the map!"); // Safety check
    
    try {
      const response = await api.post('/api/emergency/request', formData);
      alert(response.data.message);
      socket.emit('send_emergency', response.data.emergency);
      setFormData({ hospitalName: '', bloodGroupRequired: 'O+', urgencyLevel: 'High', latitude: '', longitude: '' });
    } catch (error) {
      alert("Request failed: " + error.response?.data?.error);
    }
  };

  return (
    <div>
      <h3 style={{ color: '#ee0e0eff' }}>🚨 Request Blood Emergency</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input type="text" placeholder="Hospital Name (e.g., CMC Vellore)" value={formData.hospitalName} onChange={(e) => setFormData({...formData, hospitalName: e.target.value})} required />
        
        <select value={formData.bloodGroupRequired} onChange={(e) => setFormData({...formData, bloodGroupRequired: e.target.value})}>
          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>Need: {bg}</option>)}
        </select>

        <select value={formData.urgencyLevel} onChange={(e) => setFormData({...formData, urgencyLevel: e.target.value})}>
          <option value="High">High Urgency</option>
          <option value="Medium">Medium Urgency</option>
          <option value="Low">Low Urgency</option>
        </select>

        {/* 2. Remove the input boxes and drop the MapPicker here! */}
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