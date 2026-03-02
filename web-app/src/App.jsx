import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { api } from './config/api';
import DonorForm from './components/DonorForm';
import EmergencyList from './components/EmergencyList';
import EmergencyForm from './components/EmergencyForm';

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

function App() {
  const [message, setMessage] = useState("Connecting...");
  const [isDarkMode, setIsDarkMode] = useState(false); // 1. Dark mode state!

  useEffect(() => {
    api.get('/').then(res => setMessage(res.data.message)).catch(() => setMessage("Offline"));
  }, []);

  // 2. This watches the switch and changes the whole page background
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  return (
    <Router>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
        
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
            
            {/* 3. The Toggle Button! */}
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              style={{ padding: '10px', width: 'auto', background: 'transparent', border: '1px solid currentColor', color: 'inherit', marginTop: '0' }}
            >
              {isDarkMode ? '☀️ Light' : '🌙 Dark'}
            </button>
          </nav>
        </div>
        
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
        </Routes>

      </div>
    </Router>
  );
}

export default App;