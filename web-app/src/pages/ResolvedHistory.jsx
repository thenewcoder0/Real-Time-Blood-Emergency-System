import React, { useEffect, useState } from 'react';
import { api } from '../config/api';

const scrollbarStyles = `
  .custom-scroll::-webkit-scrollbar { width: 6px; }
  .custom-scroll::-webkit-scrollbar-track { background: transparent; }
  .custom-scroll::-webkit-scrollbar-thumb { background: #10b981; border-radius: 10px; }
`;

const ResolvedHistory = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.get('/api/emergencies')
      .then(res => {
        const completed = res.data.filter(err => err.status === 'Resolved');
        setHistory(completed);
      })
      .catch(err => console.error("Error fetching history:", err));
  }, []);

  return (
    <div style={{ 
      maxWidth: '1000px', 
      margin: '0 auto', 
      padding: '30px',
      // Dynamic variables that change based on your dark-mode class
      backgroundColor: 'var(--card-bg, #ffffff)', 
      color: 'var(--text-main, #1e293b)',
      borderRadius: '16px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      border: '1px solid var(--border-color, rgba(0,0,0,0.1))',
      minHeight: '70vh',
      display: 'flex',
      flexDirection: 'column',
      transition: 'all 0.3s ease' // Smooth transition when toggling theme
    }}>
      <style>{scrollbarStyles}</style>
      
      <div style={{ 
        textAlign: 'center', 
        paddingBottom: '20px', 
        borderBottom: '1px solid var(--border-color, rgba(0,0,0,0.1))',
        marginBottom: '20px'
      }}>
        <h2 style={{ 
          color: '#10b981', 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          gap: '12px',
          margin: 0
        }}>
          ✅ Resolved Emergency Logs
        </h2>
        <p style={{ margin: '10px 0 0 0', opacity: 0.6, fontSize: '0.9rem' }}>
            Historical archive of all successfully completed requests
        </p>
      </div>

      <div className="custom-scroll" style={{ flex: 1, overflowY: 'auto', paddingRight: '10px' }}>
        {history.length === 0 ? (
          <p style={{ textAlign: 'center', marginTop: '100px', opacity: 0.5 }}>No resolved cases found.</p>
        ) : (
          history.map((err) => (
            <div key={err._id} style={{
              padding: '20px',
              marginBottom: '15px',
              borderRadius: '12px',
              backgroundColor: 'var(--item-bg, rgba(0,0,0,0.03))',
              borderLeft: '6px solid #10b981',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
            }}>
              <div>
                <strong style={{ fontSize: '1.2rem', color: 'var(--text-main)' }}>{err.hospitalName}</strong>
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '0.85rem', opacity: 0.7 }}>Blood Group:</span>
                    <span style={{ 
                        backgroundColor: '#10b981', 
                        color: 'white', 
                        padding: '2px 10px', 
                        borderRadius: '4px', 
                        fontWeight: 'bold',
                        fontSize: '0.85rem'
                    }}>
                        {err.bloodGroupRequired}
                    </span>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.75rem', opacity: 0.5, marginBottom: '4px' }}>COMPLETED ON</div>
                <div style={{ fontWeight: 'bold', fontSize: '1rem', color: 'var(--text-main)' }}>
                    {new Date(err.createdAt).toLocaleDateString('en-GB')}
                </div>
                <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>
                    {new Date(err.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ResolvedHistory;