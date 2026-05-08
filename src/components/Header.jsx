import { IoMoon, IoSunny, IoRocket } from 'react-icons/io5';
import useStore from '../store/useStore';

export default function Header() {
  const { theme, toggleTheme } = useStore();

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderBottom: '1px solid var(--glass-border)',
      }}
    >
      <div
        style={{
          maxWidth: 1440,
          margin: '0 auto',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 64,
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 11,
              background: 'var(--accent-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              boxShadow: '0 4px 15px var(--glow-primary)',
            }}
          >
            <IoRocket color="white" />
          </div>
          <div>
            <h1
              className="gradient-text"
              style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.5px', lineHeight: 1.2 }}
            >
              Space Intelligence Dashboard
            </h1>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>
              Real-time ISS Tracking • News • AI Assistant
            </p>
          </div>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          id="theme-toggle"
          aria-label="Toggle theme"
          style={{
            width: 42,
            height: 42,
            borderRadius: 11,
            border: '1px solid var(--border-color)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 19,
            transition: 'all 0.3s ease',
          }}
        >
          {theme === 'dark' ? <IoSunny /> : <IoMoon />}
        </button>
      </div>
    </header>
  );
}
