# 🚀 Space Intelligence Dashboard

A production-grade, real-time dashboard featuring live ISS tracking, news intelligence, AI chatbot, and interactive data visualizations.

## ✨ Features

- **🛰️ Live ISS Tracking** — Real-time position updates every 15 seconds with Leaflet.js map
- **📰 News Intelligence** — Multi-category news with search, sort, and localStorage caching
- **🤖 AI Chatbot** — Context-aware assistant restricted to dashboard data only
- **📊 Data Visualizations** — Speed charts, news distribution, and trajectory maps
- **🌙 Dark/Light Mode** — Persistent theme toggle with glassmorphism design
- **📱 Fully Responsive** — Mobile, tablet, and desktop layouts

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| Frontend | React 19 (Vite) |
| Styling | Tailwind CSS + Custom CSS |
| Maps | Leaflet.js |
| Charts | Recharts |
| State | Zustand |
| Storage | localStorage |

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 🔑 Environment Variables

Create a `.env` file in the root:

```env
VITE_NEWS_API_KEY=your_gnews_api_key
VITE_AI_TOKEN=your_huggingface_token
```

> **Note:** The app works fully without API keys using fallback data.

### Getting API Keys (Optional)

- **News API**: Get a free key at [gnews.io](https://gnews.io/)
- **AI Token**: Get a free token at [huggingface.co](https://huggingface.co/settings/tokens)

## 📁 Project Structure

```
src/
├── components/
│   ├── Header.jsx              # Navigation & theme toggle
│   ├── ISSTracker.jsx          # ISS tracking module
│   ├── ISSMap.jsx              # Leaflet map component
│   ├── NewsDashboard.jsx       # News article grid
│   ├── AnalyticsDashboard.jsx  # Charts & analytics
│   ├── SpeedChart.jsx          # Line/area chart
│   ├── NewsDistributionChart.jsx # Pie/doughnut chart
│   └── Chatbot.jsx             # AI chat interface
├── hooks/
│   ├── useISSData.js           # ISS data hook (15s polling)
│   ├── useNewsData.js          # News data hook (caching)
│   └── useChat.js              # Chat hook
├── services/
│   ├── issApi.js               # ISS API service
│   ├── newsApi.js              # News API service
│   └── chatApi.js              # AI chat service
├── store/
│   └── useStore.js             # Zustand global store
├── App.jsx                     # Main app component
├── main.jsx                    # Entry point
└── index.css                   # Design system & styles
```

## 🌐 Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy preview
vercel

# Deploy production
vercel --prod
```

### Vercel Environment Variables

Add these in your Vercel dashboard (Settings → Environment Variables):

- `VITE_NEWS_API_KEY` — GNews API key
- `VITE_AI_TOKEN` — Hugging Face token

## 📄 License

MIT
