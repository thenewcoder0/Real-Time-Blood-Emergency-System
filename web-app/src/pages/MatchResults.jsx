import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const MatchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract data passed from the EmergencyForm
  const { donors, count, bloodGroup } = location.state || { donors: [], count: 0, bloodGroup: 'Unknown' };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <button 
          onClick={() => navigate('/')} 
          style={{ backgroundColor: '#64748b', width: 'auto', padding: '10px 20px' }}
        >
          ← Back to Dashboard
        </button>
        <h2 style={{ margin: 0 }}>🚨 {count} Matches Found for {bloodGroup}</h2>
      </div>

      <div className="card-container" style={{ padding: '0', overflow: 'hidden' }}>
        {donors.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center' }}>
            <p style={{ fontSize: '18px', color: '#64748b' }}>No donors found within 10km. Try broadcasting again later.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ backgroundColor: 'rgba(0,0,0,0.05)' }}>
                <tr>
                  <th style={{ padding: '15px', borderBottom: '2px solid #eee' }}>Donor Name</th>
                  <th style={{ padding: '15px', borderBottom: '2px solid #eee' }}>Blood Group</th>
                  <th style={{ padding: '15px', borderBottom: '2px solid #eee' }}>Contact Info</th>
                  <th style={{ padding: '15px', borderBottom: '2px solid #eee', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {donors.map((donor, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '15px', fontWeight: 'bold' }}>{donor.name}</td>
                    <td style={{ padding: '15px' }}>
                       <span style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                         {donor.bloodGroup}
                       </span>
                    </td>
                    <td style={{ padding: '15px' }}>{donor.phone}</td>
                    <td style={{ padding: '15px', textAlign: 'right' }}>
                      <a 
                        href={`tel:${donor.phone}`} 
                        style={{ 
                          backgroundColor: '#10b981', 
                          color: 'white', 
                          padding: '10px 20px', 
                          borderRadius: '8px', 
                          textDecoration: 'none',
                          fontWeight: 'bold',
                          display: 'inline-block'
                        }}
                      >
                        📞 Call
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchResults;