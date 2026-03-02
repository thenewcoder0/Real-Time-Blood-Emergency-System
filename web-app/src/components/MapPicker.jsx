import React from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css'; // The vital CSS for the map
import L from 'leaflet';

// 🛠️ Fix for Leaflet's default missing marker icon issue in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const MapPicker = ({ position, setPosition }) => {
  // This sub-component listens for clicks on the map
  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        // When the user clicks, update the latitude and longitude
        setPosition({ latitude: e.latlng.lat, longitude: e.latlng.lng });
      },
    });

    // If we have coordinates, show the pin. If not, show nothing.
    return position.latitude !== '' ? (
      <Marker position={[position.latitude, position.longitude]} />
    ) : null;
  };

  return (
    <div style={{ height: '250px', width: '100%', marginBottom: '10px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
      {/* We center the map on Chennai by default */}
      <MapContainer center={[13.0827, 80.2707]} zoom={12} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        <LocationMarker />
      </MapContainer>
      
      {/* Small text to show the user the selected coordinates */}
      {position.latitude !== '' && (
        <div style={{ textAlign: 'center', fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
          Pin dropped at: {position.latitude.toFixed(4)}, {position.longitude.toFixed(4)}
        </div>
      )}
    </div>
  );
};

export default MapPicker;