import { create } from 'zustand';

/* ===================================================================
   Global store – theme, ISS data, news data, chat messages
   =================================================================== */

const getInitialTheme = () => {
  try {
    return localStorage.getItem('sid-theme') || 'dark';
  } catch {
    return 'dark';
  }
};

const getStoredChat = () => {
  try {
    const raw = localStorage.getItem('sid-chat');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const useStore = create((set, get) => ({
  /* ---------- Theme ---------- */
  theme: getInitialTheme(),
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('sid-theme', next);
    document.documentElement.setAttribute('data-theme', next);
    set({ theme: next });
  },

  /* ---------- Active Tab ---------- */
  activeTab: 'iss',
  setActiveTab: (tab) => set({ activeTab: tab }),

  /* ---------- ISS ---------- */
  issPosition: null,
  issPositions: [],
  issSpeed: 0,
  issSpeeds: [],
  issAstronauts: [],
  issLoading: true,
  issError: null,
  trackedCount: 0,
  _lastFetchTime: null, // track actual time between fetches for accurate speed

  setISSData: (data) => {
    const prev = get();
    const now = Date.now();

    // Validate incoming coordinates
    if (
      data == null ||
      typeof data.latitude !== 'number' ||
      typeof data.longitude !== 'number' ||
      isNaN(data.latitude) ||
      isNaN(data.longitude)
    ) {
      // Bad data – keep previous valid position, just clear loading
      set({ issLoading: false });
      return;
    }

    // Build positions trail (capped at 15)
    const positions = [...prev.issPositions, data].slice(-15);

    // Calculate speed using actual elapsed time
    let speed = prev.issSpeed;
    let hasNewSpeed = false;

    if (prev.issPosition && prev._lastFetchTime) {
      const elapsedMs = now - prev._lastFetchTime;
      if (elapsedMs > 500) {
        speed = calculateSpeed(prev.issPosition, data, elapsedMs);
        hasNewSpeed = true;
      }
    }

    // Only push speed to chart if it's a valid movement (> 0)
    // This prevents "0 km/h" dips if the API returns cached/identical coordinates
    const speeds = (hasNewSpeed && speed > 0)
      ? [...prev.issSpeeds, { time: new Date().toLocaleTimeString(), speed }].slice(-30)
      : prev.issSpeeds;

    set({
      issPosition: data,
      issPositions: positions,
      issSpeed: (hasNewSpeed && speed > 0) ? speed : prev.issSpeed, // Keep last known speed if 0
      issSpeeds: speeds,
      issLoading: false,
      issError: null,
      trackedCount: prev.trackedCount + 1,
      _lastFetchTime: now,
    });
  },

  setAstronauts: (list) => set({ issAstronauts: list }),
  setISSLoading: (v) => set({ issLoading: v }),
  setISSError: (e) => {
    // On error, keep existing position data (don't wipe map)
    set({ issError: e, issLoading: false });
  },

  /* ---------- News ---------- */
  newsArticles: [],
  newsCategory: 'technology',
  newsLoading: true,
  newsError: null,
  newsSearch: '',
  newsSort: 'date',

  setNewsArticles: (articles) => set({ newsArticles: articles, newsLoading: false, newsError: null }),
  setNewsCategory: (cat) => set({ newsCategory: cat }),
  setNewsLoading: (v) => set({ newsLoading: v }),
  setNewsError: (e) => set({ newsError: e, newsLoading: false }),
  setNewsSearch: (q) => set({ newsSearch: q }),
  setNewsSort: (s) => set({ newsSort: s }),

  /* ---------- Chat ---------- */
  chatMessages: getStoredChat(),
  chatOpen: false,
  chatLoading: false,

  addChatMessage: (msg) => {
    const updated = [...get().chatMessages, msg].slice(-30);
    localStorage.setItem('sid-chat', JSON.stringify(updated));
    set({ chatMessages: updated });
  },
  setChatOpen: (v) => set({ chatOpen: v }),
  setChatLoading: (v) => set({ chatLoading: v }),
  clearChat: () => {
    localStorage.removeItem('sid-chat');
    set({ chatMessages: [] });
  },

  /* ---------- Selected News Category (from pie chart) ---------- */
  selectedPieCategory: null,
  setSelectedPieCategory: (cat) => set({ selectedPieCategory: cat }),
}));

/* ---------- Haversine Speed Calculation (hardened) ---------- */
function calculateSpeed(prev, curr, elapsedMs) {
  const R = 6371; // Earth radius in km
  const toRad = (d) => (d * Math.PI) / 180;

  let dLat = toRad(curr.latitude - prev.latitude);
  let dLon = toRad(curr.longitude - prev.longitude);

  // Handle antimeridian crossing: if longitude delta > 180°, wrap it
  const rawDLon = curr.longitude - prev.longitude;
  if (Math.abs(rawDLon) > 180) {
    const corrected = rawDLon > 0 ? rawDLon - 360 : rawDLon + 360;
    dLon = toRad(corrected);
  }

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(prev.latitude)) *
      Math.cos(toRad(curr.latitude)) *
      Math.sin(dLon / 2) ** 2;

  // Clamp 'a' to [0, 1] to avoid NaN from floating point drift
  const aClamped = Math.min(1, Math.max(0, a));
  const c = 2 * Math.atan2(Math.sqrt(aClamped), Math.sqrt(1 - aClamped));
  const dist = R * c; // km

  // Use actual elapsed time instead of assumed 15s
  const elapsedHours = elapsedMs / 3600000;
  if (elapsedHours <= 0) return 0;

  const speed = Math.round(dist / elapsedHours);

  // ISS orbital speed ~28,000 km/h; ground-track Haversine can read up to ~40k at high latitudes
  // Reject only truly impossible values (e.g. bad data)
  if (speed > 50000 || speed < 0 || !isFinite(speed)) {
    return 0;
  }

  return speed;
}

export default useStore;
