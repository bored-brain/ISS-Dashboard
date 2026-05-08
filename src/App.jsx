import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import useStore from './store/useStore';
import Header from './components/Header';
import ISSTracker from './components/ISSTracker';
import NewsDashboard from './components/NewsDashboard';
import ChatPanel from './components/ChatPanel';

export default function App() {
  const { theme } = useStore();

  // Apply theme on mount and whenever it changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', transition: 'background 0.4s ease' }}>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: 12,
            fontSize: 14,
            fontFamily: 'Inter, sans-serif',
          },
        }}
      />

      <Header />

      {/* Main two-column layout: content + AI panel */}
      <div
        style={{
          maxWidth: 1440,
          margin: '0 auto',
          padding: '24px 24px 40px',
          display: 'grid',
          gridTemplateColumns: '1fr 360px',
          gap: 24,
          alignItems: 'start',
        }}
      >
        {/* Left column: ISS + News stacked */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
          <ISSTracker />
          <NewsDashboard />
        </div>

        {/* Right column: AI Chat panel (sticky) */}
        <div style={{ position: 'sticky', top: 88 }}>
          <ChatPanel />
        </div>
      </div>

      <footer
        style={{
          textAlign: 'center',
          padding: '20px 24px',
          borderTop: '1px solid var(--border-color)',
          color: 'var(--text-muted)',
          fontSize: 12,
        }}
      >
        Space Intelligence Dashboard • Real-time ISS Tracking • News Intelligence • AI Assistant
      </footer>
    </div>
  );
}
