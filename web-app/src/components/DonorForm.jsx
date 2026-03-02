import React, { useState } from 'react';
import { api } from '../config/api';
import MapPicker from './MapPicker'; // 1. Import the map

const DonorForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    bloodGroup: 'O+',
    phone: '',
    latitude: '',
    longitude: ''
  });

  const handleGetLocation = (e) => {
    e.preventDefault();
    if (!navigator.geolocation) return alert("Browser doesn't support geolocation!");
    navigator.geolocation.getCurrentPosition(
      (pos) => setFormData({ ...formData, latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      (err) => alert("Could not get location. Please allow location permissions.")
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(formData.latitude === '') return alert("Please drop a pin on the map!"); // Safety check

    try {
      const response = await api.post('/api/donors/register', formData);
      alert(response.data.message);
      setFormData({ name: '', bloodGroup: 'O+', phone: '', latitude: '', longitude: '' });
    } catch (error) {
      alert("Registration failed: " + error.response?.data?.error);
    }
  };

  return (
    <div>
      <h3 style={{ color: '#ee0e0eff' }}>❤️ Register New Donor</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input type="text" placeholder="Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
        
        <select value={formData.bloodGroup} onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})}>
          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
        </select>
        
        <input type="text" placeholder="Phone Number" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} required />
        
        {/* 2. Drop the MapPicker here! */}
        <p style={{ margin: '5px 0 0 0', fontSize: '14px', fontWeight: 'bold' }}>📍 Click the map to set your location:</p>
        <MapPicker 
          position={{ latitude: formData.latitude, longitude: formData.longitude }} 
          setPosition={(coords) => setFormData({ ...formData, latitude: coords.latitude, longitude: coords.longitude })} 
        />

        <button onClick={handleGetLocation} style={{ backgroundColor: '#3b82f6', marginTop: '0' }}>
          🎯 Auto-Detect My Location
        </button>
        
        <button type="submit" style={{ marginTop: '10px' }}>Register Donor</button>
      </form>
    </div>
  );
};

export default DonorForm;