import { useEffect, useState, useCallback } from 'react';
import { IoRefresh, IoLocationSharp, IoSpeedometer, IoEarth, IoNavigate, IoPeople, IoFlash } from 'react-icons/io5';
import useISSData from '../hooks/useISSData';
import { fetchNearestLocation } from '../services/issApi';
import ISSMap from './ISSMap';
import SpeedChart from './SpeedChart';

export default function ISSTracker() {
  const {
    position,
    positions,
    speed,
    speeds,
    astronauts,
    loading,
    error,
    trackedCount,
    manualRefresh,
  } = useISSData();

  const [locationName, setLocationName] = useState('Calculating...');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Update nearest location when position changes
  useEffect(() => {
    if (position) {
      fetchNearestLocation(position.latitude, position.longitude).then(setLocationName);
    }
  }, [position]);

  const handleRefresh = useCallback(() => {
    manualRefresh();
  }, [manualRefresh]);

  // Full error screen only when we have no data at all
  if (error && !position) {
    return (
      <div className="fade-in-up" style={{ textAlign: 'center', padding: 60 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
        <h3 style={{ color: 'var(--error)', marginBottom: 8 }}>Failed to load ISS data</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>{error}</p>
        <button className="btn-primary" onClick={handleRefresh}>
          <IoRefresh /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Section Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="live-dot" />
          ISS Live Tracking
        </h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-secondary" onClick={handleRefresh} id="iss-refresh-btn">
            <IoRefresh /> Refresh Now
          </button>
          <button
            onClick={() => setAutoRefresh((v) => !v)}
            id="iss-auto-refresh-btn"
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color)',
              background: autoRefresh ? 'var(--accent-gradient)' : 'var(--bg-card)',
              color: autoRefresh ? 'white' : 'var(--text-secondary)',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.3s ease',
            }}
          >
            <IoFlash /> Auto-Refresh: {autoRefresh ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Transient error banner */}
      {error && position && (
        <div
          style={{
            padding: '10px 16px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 13,
            color: 'var(--warning)',
          }}
        >
          <span>⚠️ Live update failed — showing last known position</span>
          <button className="btn-secondary" onClick={handleRefresh} style={{ fontSize: 12, padding: '4px 12px' }}>
            <IoRefresh /> Retry
          </button>
        </div>
      )}

      {/* ── Stat Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
        <StatCard icon={<IoLocationSharp />} label="Latitude / Longitude"
          value={position ? `${position.latitude.toFixed(3)}, ${position.longitude.toFixed(3)}` : '—'}
          color="#7c3aed" loading={loading} />
        <StatCard icon={<IoSpeedometer />} label="Speed"
          value={speed !== null && speed !== undefined && trackedCount > 1 ? `${speed.toLocaleString()} km/h` : 'Calculating...'}
          color="#10b981" loading={loading} />
        <StatCard icon={<IoEarth />} label="Nearest Place"
          value={locationName} color="#f59e0b" loading={loading} />
        <StatCard icon={<IoNavigate />} label="Tracked Positions"
          value={trackedCount.toString()} color="#06b6d4" loading={loading} />
      </div>

      {/* ── Map + Speed Chart Side by Side ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gap: 20, alignItems: 'start' }}>

        {/* Map */}
        <div className="glass-card" style={{ overflow: 'hidden', padding: 0 }}>
          <div style={{ height: 360 }}>
            <ISSMap position={position} positions={positions} />
          </div>
        </div>

        {/* Speed Chart */}
        <div className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <IoSpeedometer style={{ color: 'var(--accent-primary)' }} />
            ISS Speed Trend
          </h3>
          <div style={{ height: 300, minWidth: 0 }}>
            <SpeedChart speeds={speeds} />
          </div>
        </div>
      </div>

      {/* ── People in Space ── */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <IoPeople style={{ fontSize: 18, color: 'var(--accent-primary)' }} />
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>People in Space</h3>
          {astronauts.length > 0 && (
            <span style={{
              marginLeft: 'auto',
              background: 'var(--accent-gradient)',
              color: 'white',
              padding: '2px 10px',
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 700,
            }}>
              {astronauts.length}
            </span>
          )}
        </div>

        {astronauts.length === 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8 }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton" style={{ height: 40, borderRadius: 8 }} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 8 }}>
            {astronauts.map((a, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 12px',
                background: 'var(--bg-primary)',
                borderRadius: 10,
                border: '1px solid var(--border-color)',
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: `hsl(${(i * 40) % 360}, 60%, 50%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, color: 'white', fontWeight: 700, flexShrink: 0,
                }}>
                  {a.name.charAt(0)}
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <p style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.name}</p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.craft}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, loading }) {
  return (
    <div className="stat-card">
      {loading && !value ? (
        <div>
          <div className="skeleton" style={{ width: 80, height: 12, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: '80%', height: 22 }} />
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <span style={{ color, fontSize: 15 }}>{icon}</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {label}
            </span>
          </div>
          <p style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.3px' }}>{value}</p>
        </>
      )}
    </div>
  );
}
