import { type FormEvent, useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CATEGORIES } from '../lib/categories';
import { apiCreateComplaint, apiUploadImage } from '../api/client';

// Fix Leaflet default icon path in Vite
const markerIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function ReportIssuePage() {
  const nav = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0].value as string);
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState<number>(18.52043);
  const [lng, setLng] = useState<number>(73.856743);
  const [hasLocation, setHasLocation] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // try browser geolocation
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setHasLocation(true);
      },
      () => { /* user denied — leave default */ },
      { timeout: 5000 }
    );
  }, []);

  function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    setUploadedUrl(null);
    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(f ? URL.createObjectURL(f) : null);
  }

  async function uploadIfNeeded(): Promise<string | null> {
    if (!file) return null;
    if (uploadedUrl) return uploadedUrl;
    setUploading(true);
    try {
      const res = await apiUploadImage(file);
      setUploadedUrl(res.url);
      return res.url;
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!hasLocation) {
      setError('Please click on the map to set the issue location.');
      return;
    }

    setBusy(true);
    try {
      const imageUrl = await uploadIfNeeded();
      const complaint = await apiCreateComplaint({
        title,
        description,
        category_confirmed: category,
        latitude: lat,
        longitude: lng,
        address: address || undefined,
        image_urls: imageUrl ? [imageUrl] : [],
      });
      nav(`/citizen/complaints/${complaint.id}`, { replace: true });
    } catch (err: any) {
      const details = err?.response?.data?.details;
      setError(
        details
          ? Object.values(details).flat().join(', ')
          : err?.response?.data?.error ?? 'Failed to submit complaint'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-blue-700">Report a civic issue</h1>
        <Link to="/citizen" className="text-sm text-blue-600 hover:underline">← Back</Link>
      </div>

      <form onSubmit={onSubmit} className="bg-white rounded-2xl shadow p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input
            required minLength={4} maxLength={200}
            value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Large pothole near bus stop"
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            required minLength={10} maxLength={3000} rows={4}
            value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you see, how long it's been there, and any impact"
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select
              value={category} onChange={(e) => setCategory(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Address / locality (optional)</label>
            <input
              value={address} onChange={(e) => setAddress(e.target.value)} maxLength={255}
              placeholder="Near landmark, street name"
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Location <span className="text-slate-400 font-normal">(click on the map to set the spot)</span>
          </label>
          <div className="h-64 rounded-lg overflow-hidden border">
            <MapContainer
              center={[lat, lng]} zoom={14} style={{ height: '100%', width: '100%' }}
              scrollWheelZoom
            >
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapClickHandler onPick={(la, ln) => { setLat(la); setLng(ln); setHasLocation(true); }} />
              {hasLocation && <Marker position={[lat, lng]} icon={markerIcon} />}
            </MapContainer>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {hasLocation
              ? `Selected: ${lat.toFixed(6)}, ${lng.toFixed(6)}`
              : 'No location selected yet — click anywhere on the map.'}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Photo (optional, max 5 MB)</label>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPickFile} />
          {previewUrl && (
            <div className="mt-2">
              <img src={previewUrl} alt="Preview" className="max-h-48 rounded-lg border" />
            </div>
          )}
          {uploading && <p className="text-xs text-blue-600 mt-1">Uploading…</p>}
          {uploadedUrl && <p className="text-xs text-green-600 mt-1">Image uploaded ✓</p>}
        </div>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="button" onClick={() => nav('/citizen')}
            className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit" disabled={busy}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-60"
          >
            {busy ? 'Submitting…' : 'Submit complaint'}
          </button>
        </div>
      </form>
    </div>
  );
}