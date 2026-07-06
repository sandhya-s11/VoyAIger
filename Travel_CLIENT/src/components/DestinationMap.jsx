import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { FaMapMarkerAlt } from 'react-icons/fa';

// Fix for default Leaflet marker icons in React
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Component to dynamically update map center
function MapUpdater({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function DestinationMap({ city = 'Delhi', places = [], zoom = 12 }) {
  const [center, setCenter] = useState([28.6139, 77.2090]); // Default Delhi
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCoordinates = async () => {
      setLoading(true);
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&format=json`);
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          setCenter([data.results[0].latitude, data.results[0].longitude]);
        }
      } catch (err) {
        console.error("Geocoding failed", err);
      }
      setLoading(false);
    };
    fetchCoordinates();
  }, [city]);

  if (loading) {
    return (
      <div className="w-full h-full min-h-[300px] flex items-center justify-center bg-slate-800/50 rounded-2xl animate-pulse">
        <FaMapMarkerAlt className="text-4xl text-slate-500 animate-bounce" />
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[300px] rounded-2xl overflow-hidden shadow-xl border border-white/10 relative z-0">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={center} zoom={zoom} />
        
        {/* Main City Marker */}
        <Marker position={center}>
          <Popup>
            <div className="text-center">
              <strong>{city}</strong>
              <br />
              Top Destination
            </div>
          </Popup>
        </Marker>

        {/* Nearby Places/Hotels Markers */}
        {places.map((place, idx) => (
          <Marker 
            key={idx} 
            position={[
              center[0] + (Math.random() - 0.5) * 0.05, 
              center[1] + (Math.random() - 0.5) * 0.05
            ]}
          >
            <Popup>
              <strong>{place.name}</strong><br/>
              {place.price && `₹${place.price}`}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
