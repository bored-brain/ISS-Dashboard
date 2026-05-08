import { IoSpeedometer, IoPieChart, IoMap } from 'react-icons/io5';
import useStore from '../store/useStore';
import SpeedChart from './SpeedChart';
import NewsDistributionChart from './NewsDistributionChart';
import ISSMap from './ISSMap';

export default function AnalyticsDashboard() {
  const {
    issPosition,
    issPositions,
    issSpeeds,
    newsArticles,
    selectedPieCategory,
    setSelectedPieCategory,
  } = useStore();

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Top Row: Speed Chart + Pie Chart */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)', gap: 24 }}>
        {/* Speed Chart */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <IoSpeedometer style={{ fontSize: 20, color: 'var(--accent-primary)' }} />
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>ISS Speed Over Time</h3>
            <span
              style={{
                marginLeft: 'auto',
                fontSize: 12,
                color: 'var(--text-muted)',
                background: 'var(--bg-primary)',
                padding: '3px 10px',
                borderRadius: 20,
              }}
            >
              Last {issSpeeds.length} readings
            </span>
          </div>
          <div style={{ height: 320, minWidth: 0 }}>
            <SpeedChart speeds={issSpeeds} />
          </div>
        </div>

        {/* Pie Chart */}
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <IoPieChart style={{ fontSize: 20, color: 'var(--accent-secondary)' }} />
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>News Distribution</h3>
          </div>
          {selectedPieCategory && (
            <button
              className="btn-secondary"
              onClick={() => setSelectedPieCategory(null)}
              style={{ marginBottom: 12, fontSize: 12 }}
            >
              Clear filter: {selectedPieCategory}
            </button>
          )}
          <div style={{ height: 280, minWidth: 0 }}>
            <NewsDistributionChart
              articles={newsArticles}
              onSliceClick={setSelectedPieCategory}
              selectedCategory={selectedPieCategory}
            />
          </div>
        </div>
      </div>

      {/* Bottom: Full-width Map */}
      <div className="glass-card" style={{ overflow: 'hidden', padding: 0 }}>
        <div
          style={{
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <IoMap style={{ fontSize: 20, color: 'var(--accent-primary)' }} />
          <h3 style={{ fontSize: 18, fontWeight: 700 }}>ISS Trajectory Map</h3>
          <span className="live-dot" style={{ marginLeft: 8 }} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Live tracking</span>
        </div>
        <div style={{ height: 400 }}>
          <ISSMap position={issPosition} positions={issPositions} />
        </div>
      </div>
    </div>
  );
}
