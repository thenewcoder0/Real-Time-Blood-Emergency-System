import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { api, socket } from './config/api';
import DonorForm from './components/DonorForm';
import EmergencyList from './components/EmergencyList';
import EmergencyForm from './components/EmergencyForm';
import MatchResults from './pages/MatchResults';
import ResolvedHistory from './pages/ResolvedHistory';

// Navigation Link Helper
const NavLink = ({ to, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link 
      to={to} 
      style={{ 
        padding: '10px 20px', 
        textDecoration: 'none', 
        color: isActive ? 'white' : '#ef4444', 
        backgroundColor: isActive ? '#ef4444' : 'transparent',
        border: '1px solid #ef4444',
        borderRadius: '6px',
        fontWeight: 'bold',
        transition: 'all 0.2s'
      }}
    >
      {children}
    </Link>
  );
};

// Main Logic Component (Inside the Router context)
function AppContent() {
  const [message, setMessage] = useState("Connecting...");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const navigate = useNavigate();

  // 1. Check Server Connection
  useEffect(() => {
    api.get('/').then(res => setMessage(res.data.message)).catch(() => setMessage("Offline"));
  }, []);

  // 2. Dark Mode Toggle Effect
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  // 3. GLOBAL SOCKET LISTENERS
  useEffect(() => {
    // Listen for personal matches (Redirect the requester)
    socket.on('emergency_match', (data) => {
      navigate('/matches', { 
        state: { 
          donors: data.donors, 
          count: data.count, 
          bloodGroup: data.bloodGroup || "Required"
        } 
      });
    });

    // Global alert for new emergencies
    socket.on('emergency_update', (newEmergency) => {
      console.log("Real-time update received:", newEmergency);
    });

    // Listener for resolved emergencies
    socket.on('emergency_resolved', (updatedEmergency) => {
      console.log("Emergency marked as resolved:", updatedEmergency._id);
    });

    return () => {
      socket.off('emergency_match');
      socket.off('emergency_update');
      socket.off('emergency_resolved');
    };
  }, [navigate]);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
      
      {/* Header & Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '2px solid #334155', paddingBottom: '20px' }}>
        <div>
          <h1>Blood Emergency System</h1>
          <p style={{ margin: 0, opacity: 0.8 }}>
            Server Status: <strong>{message}</strong>
          </p>
        </div>
        
        <nav style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <NavLink to="/">🏥 Dashboard</NavLink>
          <NavLink to="/donor">❤️ Register</NavLink>
          <NavLink to="/history">📜 History</NavLink> 
          
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            style={{ 
              padding: '10px', 
              width: 'auto', 
              background: 'transparent', 
              border: '1px solid currentColor', 
              color: 'inherit', 
              marginTop: '0',
              cursor: 'pointer',
              borderRadius: '6px'
            }}
          >
            {isDarkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
        </nav>
      </div>
      
      {/* Page Routing */}
      <Routes>
        <Route path="/" element={
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
            <div className="card-container"><EmergencyForm /></div>
            <div className="card-container"><EmergencyList /></div>
          </div>
        } />
        
        <Route path="/donor" element={
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="card-container" style={{ width: '100%', maxWidth: '500px' }}><DonorForm /></div>
          </div>
        } />

        <Route path="/matches" element={<MatchResults />} />
        <Route path="/history" element={<ResolvedHistory />} />
      </Routes>
    </div>
  );
}

// Root Component
function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;