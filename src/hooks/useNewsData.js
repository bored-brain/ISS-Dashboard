import { useEffect, useCallback, useRef } from 'react';
import useStore from '../store/useStore';
import { fetchUnifiedNews } from '../services/newsApi';

/**
 * Custom hook for Unified News Feed
 */
export default function useNewsData() {
  const {
    newsArticles,
    newsLoading,
    newsError,
    newsSort,
    newsSearch,
    selectedPieCategory,
    setNewsArticles,
    setNewsLoading,
    setNewsError,
    setNewsSort,
    setNewsSearch,
    setSelectedPieCategory,
  } = useStore();

  const isMounted = useRef(true);

  const loadNews = useCallback(async () => {
    setNewsLoading(true);
    setNewsError(null);
    try {
      const articles = await fetchUnifiedNews();
      if (isMounted.current) {
        setNewsArticles(articles);
      }
    } catch (err) {
      if (isMounted.current) {
        setNewsError(err.message);
      }
    } finally {
      if (isMounted.current) {
        setNewsLoading(false);
      }
    }
  }, [setNewsArticles, setNewsLoading, setNewsError]);

  useEffect(() => {
    isMounted.current = true;
    loadNews();
    return () => { isMounted.current = false; };
  }, [loadNews]);

  // Derived filtered & sorted articles
  let result = [...newsArticles];

  // 1. Filter by Search
  if (newsSearch) {
    const q = newsSearch.toLowerCase();
    result = result.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q)
    );
  }

  // 2. Filter by Pie Chart selection
  if (selectedPieCategory) {
    result = result.filter((a) => a.category.toLowerCase() === selectedPieCategory.toLowerCase());
  }

  // 3. Sort
  result.sort((a, b) => {
    if (newsSort === 'date') {
      return new Date(b.publishedAt) - new Date(a.publishedAt);
    }
    return a.source.localeCompare(b.source);
  });

  return {
    articles: result,
    allArticles: newsArticles,
    loading: newsLoading,
    error: newsError,
    sort: newsSort,
    search: newsSearch,
    selectedPieCategory,
    refreshNews: loadNews,
    setSort: setNewsSort,
    handleSearch: setNewsSearch,
    setSelectedPieCategory,
  };
}
