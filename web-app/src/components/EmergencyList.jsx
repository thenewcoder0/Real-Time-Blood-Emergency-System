import React, { useEffect, useState } from 'react';
import { api, socket } from '../config/api';

const scrollbarStyles = `
  .custom-scroll::-webkit-scrollbar { width: 6px; }
  .custom-scroll::-webkit-scrollbar-track { background: transparent; }
  .custom-scroll::-webkit-scrollbar-thumb { background: #ef4444; border-radius: 10px; }
`;

const EmergencyList = () => {
  const [emergencies, setEmergencies] = useState([]);

  useEffect(() => {
    // 1. Fetch initial data and filter for Pending only
    api.get('/api/emergencies')
      .then(res => {
        const activeOnly = res.data.filter(err => err.status === 'Pending');
        setEmergencies(activeOnly);
      })
      .catch(err => console.log(err));

    // 2. Listen for NEW emergencies
    socket.on('emergency_update', (data) => {
      setEmergencies((prev) => [data, ...prev]);
    });

    // 3. Listen for RESOLVED emergencies - Remove them from the list immediately
    socket.on('emergency_resolved', (updatedData) => {
      setEmergencies((prev) => prev.filter(err => err._id !== updatedData._id));
    });

    return () => {
      socket.off('emergency_update');
      socket.off('emergency_resolved');
    };
  }, []);

  // Function to call the resolve API
  const handleResolve = async (id) => {
    try {
      await api.patch(`/api/emergencies/${id}/resolve`);
      // No need to manually filter here; the socket listener above handles it for all clients
    } catch (err) {
      console.error("Error resolving emergency:", err);
      alert("Failed to update status.");
    }
  };

  return (
    <div style={{ 
      height: '600px', 
      display: 'flex', 
      flexDirection: 'column',
      borderRadius: '16px',
      overflow: 'hidden',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.2)',
      border: '1px solid var(--border-color, rgba(255, 255, 255, 0.1))',
      backgroundColor: 'var(--card-bg, #ffffff)',
      color: 'var(--text-main, #1e293b)'
    }}>
      <style>{scrollbarStyles}</style>
      
      <div style={{ 
        padding: '20px', 
        borderBottom: '1px solid var(--border-color, rgba(0,0,0,0.1))',
        textAlign: 'center',
        backgroundColor: 'rgba(239, 68, 68, 0.08)'
      }}>
        <h3 style={{ margin: 0, color: '#ef4444', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
          Active Emergency Requests 🚨
        </h3>
      </div>

      <div className="custom-scroll" style={{ 
        flex: 1, 
        overflowY: 'auto', 
        padding: '15px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {emergencies.length === 0 ? (
          <p style={{ textAlign: 'center', opacity: 0.5, marginTop: '50px' }}>No active emergencies.</p>
        ) : (
          emergencies.map((err, index) => (
            <div key={err._id} style={{
              padding: '16px',
              borderRadius: '12px',
              borderLeft: `6px solid ${err.urgencyLevel === 'High' ? '#ef4444' : '#f59e0b'}`,
              backgroundColor: 'var(--item-bg, rgba(0,0,0,0.04))',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              transition: 'all 0.3s ease'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: '700', fontSize: '1.05rem', color: 'var(--text-main)' }}>
                    {err.hospitalName}
                </span>
                <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>
                    {new Date(err.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>Needs:</span>
                <span style={{ 
                    backgroundColor: '#ef4444', 
                    color: 'white', 
                    padding: '2px 8px', 
                    borderRadius: '4px',
                    fontWeight: 'bold',
                    fontSize: '0.85rem'
                }}>
                    {err.bloodGroupRequired}
                </span>
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                marginTop: '4px',
                paddingTop: '8px',
                borderTop: '1px solid var(--border-color, rgba(0,0,0,0.05))'
              }}>
                <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                  Urgency: <b style={{ color: err.urgencyLevel === 'High' ? '#ef4444' : '#f59e0b' }}>
                    {err.urgencyLevel}
                  </b>
                </span>
                
                <button 
                  onClick={() => handleResolve(err._id)}
                  style={{ 
                    backgroundColor: '#10b981', 
                    color: 'white', 
                    border: 'none', 
                    padding: '6px 12px', 
                    borderRadius: '4px', 
                    cursor: 'pointer',
                    fontSize: '0.75rem', 
                    fontWeight: 'bold',
                    width: 'fit-content',
                    minWidth: '80px',
                    lineHeight: '1',
                    transition: 'transform 0.1s active'
                  }}
                >
                  Resolve
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EmergencyList;