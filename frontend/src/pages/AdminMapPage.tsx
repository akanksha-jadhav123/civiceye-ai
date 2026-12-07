import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { apiListAdminComplaints, type Complaint } from '../api/client';
import { STATUS_COLOR, PRIORITY_LABEL } from '../lib/categories';

// Fix Leaflet default icon path in Vite
const markerIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function AdminMapPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiListAdminComplaints()
      .then((res) => setComplaints(res.items))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading map data…</div>;

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between z-10 relative">
        <div>
          <h1 className="text-xl font-bold text-slate-800">City Complaint Map</h1>
          <p className="text-sm text-slate-500">Visualizing {complaints.length} reported issues</p>
        </div>
        <Link to="/admin" className="text-blue-600 hover:underline text-sm font-medium">
          ← Back to Dashboard
        </Link>
      </div>

      {/* Map Container */}
      <div className="flex-1">
        <MapContainer
          center={[18.52043, 73.856743]} // Default center (can be changed to your city)
          zoom={12}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {complaints.map((c) => (
            <Marker key={c.id} position={[c.latitude, c.longitude]} icon={markerIcon}>
              <Popup>
                <div className="w-48">
                  <p className="text-xs font-mono text-slate-400">{c.ticket_no}</p>
                  <p className="font-bold text-slate-800">{c.title}</p>
                  <p className="text-xs text-slate-500 mt-1">{c.address}</p>
                  
                  <div className="flex flex-wrap gap-1 mt-2">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${STATUS_COLOR[c.status] ?? 'bg-slate-100'}`}>
                      {c.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                      {PRIORITY_LABEL[c.priority] ?? c.priority}
                    </span>
                  </div>
                  
                  <Link to={`/admin/complaints`} className="block mt-3 text-xs text-center text-blue-600 bg-blue-50 py-1 rounded hover:bg-blue-100">
                    Manage this issue
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}