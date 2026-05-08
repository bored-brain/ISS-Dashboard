import { useState } from 'react';
import {
  IoSearch,
  IoRefresh,
  IoSwapVertical,
  IoOpenOutline,
  IoTimeOutline,
  IoNewspaper,
} from 'react-icons/io5';
import useNewsData from '../hooks/useNewsData';
import { CATEGORIES } from '../services/newsApi';

import NewsCharts from './NewsCharts';

export default function NewsDashboard() {
  const {
    articles,
    allArticles,
    category,
    loading,
    error,
    sort,
    changeCategory,
    refreshNews,
    handleSearch,
    setSort,
    selectedPieCategory,
    setSelectedPieCategory,
  } = useNewsData();

  const [imageErrors, setImageErrors] = useState({});

  if (error) {
    return (
      <div className="fade-in-up" style={{ textAlign: 'center', padding: 60 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>📰</div>
        <h3 style={{ color: 'var(--error)', marginBottom: 8 }}>Failed to load news</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>{error}</p>
        <button className="btn-primary" onClick={refreshNews}>
          <IoRefresh /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Visual Analytics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
        <NewsCharts />
      </div>

      {/* Section Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10 }}>
          <IoNewspaper style={{ color: 'var(--accent-primary)' }} />
          Intelligence Feed
          {selectedPieCategory && (
            <span style={{ 
              fontSize: 11, 
              background: 'var(--accent-gradient)', 
              color: 'white', 
              padding: '2px 10px', 
              borderRadius: 20,
              marginLeft: 10 
            }}>
              {selectedPieCategory}
            </span>
          )}
        </h2>
      </div>

      {/* Controls */}
      <div className="glass-card" style={{ padding: 16 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
          }}
        >
          {/* Search */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: 10,
              padding: '0 12px',
              flex: '1 1 200px',
              minWidth: 200,
            }}
          >
            <IoSearch style={{ color: 'var(--text-muted)', fontSize: 16, flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search feed..."
              onChange={(e) => handleSearch(e.target.value)}
              id="news-search"
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--text-primary)',
                fontSize: 14,
                padding: '10px 0',
                width: '100%',
                outline: 'none',
                fontFamily: 'Inter, sans-serif',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 12, flexShrink: 0 }}>
            {/* Sort */}
            <button
              className="btn-secondary"
              onClick={() => setSort(sort === 'date' ? 'source' : 'date')}
              id="news-sort-btn"
            >
              <IoSwapVertical /> {sort === 'date' ? 'Sort by Date' : 'Sort by Source'}
            </button>

            {/* Refresh */}
            <button className="btn-secondary" onClick={refreshNews} id="news-refresh-btn">
              <IoRefresh /> Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 20,
          }}
        >
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="news-card" style={{ overflow: 'hidden' }}>
              <div className="skeleton" style={{ height: 180 }} />
              <div style={{ padding: 20 }}>
                <div className="skeleton" style={{ height: 18, marginBottom: 10, width: '90%' }} />
                <div className="skeleton" style={{ height: 14, marginBottom: 6, width: '60%' }} />
                <div className="skeleton" style={{ height: 14, marginBottom: 12, width: '75%' }} />
                <div className="skeleton" style={{ height: 50 }} />
              </div>
            </div>
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <IoNewspaper style={{ fontSize: 48, color: 'var(--text-muted)', marginBottom: 12 }} />
          <p style={{ color: 'var(--text-secondary)' }}>No articles found.</p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 20,
          }}
        >
          {articles.map((article, idx) => (
            <article
              key={article.id}
              className="news-card fade-in-up"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              {/* Image */}
              <div style={{ overflow: 'hidden', height: 180, background: 'var(--bg-primary)' }}>
                {article.image && !imageErrors[article.id] ? (
                  <img
                    src={article.image}
                    alt={article.title}
                    loading="lazy"
                    onError={() => setImageErrors((prev) => ({ ...prev, [article.id]: true }))}
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: `linear-gradient(135deg, hsl(${(idx * 50) % 360}, 50%, 30%), hsl(${((idx * 50) + 60) % 360}, 50%, 20%))`,
                    }}
                  >
                    <IoNewspaper style={{ fontSize: 48, color: 'rgba(255,255,255,0.3)' }} />
                  </div>
                )}
              </div>

              {/* Content */}
              <div style={{ padding: 20 }}>
                {/* Source and Date */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 10,
                    gap: 8,
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: 'var(--accent-primary)',
                      background: 'rgba(124, 58, 237, 0.1)',
                      padding: '3px 10px',
                      borderRadius: 20,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}
                  >
                    {article.source}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      flexShrink: 0,
                    }}
                  >
                    <IoTimeOutline />
                    {new Date(article.publishedAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Title */}
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    lineHeight: 1.4,
                    marginBottom: 8,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {article.title}
                </h3>

                {/* Author */}
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                  By {article.author}
                </p>

                {/* Description */}
                <p
                  style={{
                    fontSize: 13,
                    color: 'var(--text-secondary)',
                    lineHeight: 1.6,
                    marginBottom: 16,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {article.description}
                </p>

                {/* Read More */}
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{
                    display: 'inline-flex',
                    fontSize: 13,
                    padding: '8px 18px',
                    textDecoration: 'none',
                  }}
                >
                  Read More <IoOpenOutline />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
