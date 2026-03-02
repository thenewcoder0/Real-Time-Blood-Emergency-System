import React, { useEffect, useState } from 'react';
import { api, socket } from '../config/api';

const EmergencyList = () => {
  const [emergencies, setEmergencies] = useState([]);

  useEffect(() => {
    // 1. Fetch existing emergencies from the database and SET them
    api.get('/api/emergency/all')
      .then(res => {
        setEmergencies(res.data); // <-- This is the missing piece!
      })
      .catch(err => console.error("Error fetching emergencies:", err));

    // 2. Listen for LIVE emergencies via Socket.io
    socket.on('receive_emergency', (data) => {
      setEmergencies((prev) => [data, ...prev]);
    });

    return () => socket.off('receive_emergency');
  }, []);

return (
    <div className="emergency-alert-box">
      <h3>Active Emergency Requests 🚨</h3>
      {emergencies.length === 0 ? <p>No active emergencies.</p> : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {emergencies.map((err, index) => (
            <li key={index} className="emergency-list-item">
              <strong>{err.hospitalName}</strong> needs <strong>{err.bloodGroupRequired}</strong>
              <br />
              <small>Urgency: {err.urgencyLevel} | Status: {err.status}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default EmergencyList;