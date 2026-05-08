/* ===================================================================
   News API Service — Unified GNews Integration
   =================================================================== */

const GNEWS_BASE = 'https://gnews.io/api/v4';
const CACHE_KEY = 'sid-news-unified';
const CACHE_TTL = 15 * 60 * 1000;

export const CATEGORIES = ['technology', 'science', 'world', 'business', 'health'];

function normalizeArticle(raw, category, index) {
  // Handle both GNews API structure and our fallback structure
  const sourceName = typeof raw.source === 'string' ? raw.source : (raw.source?.name || 'News Source');
  
  return {
    id: `${category}-${index}-${Date.now()}-${Math.random()}`,
    title: raw.title || 'Untitled',
    description: raw.description || '',
    image: raw.image || null,
    source: sourceName,
    author: raw.author || sourceName || 'Staff',
    publishedAt: raw.publishedAt || new Date().toISOString(),
    url: raw.url || '#',
    category: category || 'general',
  };
}

/**
 * Fetch a unified news feed from multiple categories
 */
export async function fetchUnifiedNews() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw);
      if (Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.articles;
      }
    }
  } catch (e) {}

  const apiKey = import.meta.env.VITE_NEWS_API_KEY;
  if (!apiKey || apiKey === 'undefined') return getFallbackUnified();

  try {
    const url = `${GNEWS_BASE}/top-headlines?q=space OR science OR technology&lang=en&max=20&token=${apiKey}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (data.articles) {
        const articles = data.articles.map((a, i) => {
          const randomCat = CATEGORIES[i % CATEGORIES.length];
          return normalizeArticle(a, randomCat, i);
        });
        localStorage.setItem(CACHE_KEY, JSON.stringify({ articles, timestamp: Date.now() }));
        return articles;
      }
    }
  } catch (err) {}

  return getFallbackUnified();
}

function getFallbackUnified() {
  const fallbacks = [
    { title: 'ISS Astronauts Conduct Historic Spacewalk', source: 'NASA', category: 'science', description: 'Astronauts successfully installed new solar arrays during a 7-hour spacewalk.' },
    { title: 'New AI Model Outperforms Humans in Math', source: 'Anthropic', category: 'technology', description: 'A breakthrough in reasoning models shows significant progress in logic.' },
    { title: 'Global Economy Shows Resilience Amid Shifts', source: 'Reuters', category: 'business', description: 'Markets respond positively to latest inflation data.' },
    { title: 'Climate Summit Reaches New Emissions Deal', source: 'BBC News', category: 'world', description: 'Over 100 nations commit to net-zero targets by 2050.' },
    { title: 'Breakthrough in Cancer Research Announced', source: 'Nature', category: 'health', description: 'New immunotherapy trial shows 90% success rate.' },
    { title: 'James Webb Telescope Captures Deep Field Image', source: 'NASA', category: 'science', description: 'The clearest view of the early universe yet.' },
    { title: 'Smartphone Market Sees Surprise Growth', source: 'The Verge', category: 'technology', description: 'Next-gen devices drive record upgrade cycles.' },
    { title: 'Global Healthcare Access Improving', source: 'WHO', category: 'health', description: 'New initiatives reach remote populations with vital care.' }
  ];

  return fallbacks.map((a, i) => normalizeArticle(
    { ...a, publishedAt: new Date(Date.now() - i * 3600000).toISOString() },
    a.category,
    i
  ));
}
