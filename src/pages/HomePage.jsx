import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { CategoryPills, VideoGrid, useVideoFeed } from '../features/video-feed/index.js';
import { useApp } from '../store/AppContext.jsx';
import { searchYouTubeVideos, isYouTubeApiEnabled } from '../services/youtubeApi.js';
import './HomePage.css';

function HomePage() {
  const { searchQuery } = useApp();
  const [ytSearchResults, setYtSearchResults] = useState([]);
  const [isSearchingYt, setIsSearchingYt] = useState(false);
  const {
    videos,
    selectedCategory,
    setSelectedCategory,
    isLoading,
    isLoadingMore,
    hasMore,
    loadMore,
  } = useVideoFeed();

  const sentinelRef = useRef(null);

  // Infinite Scroll Trigger
  useEffect(() => {
    if (!sentinelRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting && !isLoading && !isLoadingMore && hasMore) {
          loadMore();
        }
      },
      { rootMargin: '350px' }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [isLoading, isLoadingMore, hasMore, loadMore]);

  // Fetch real YouTube search results when searchQuery changes
  useEffect(() => {
    const q = searchQuery?.trim();
    if (!q || !isYouTubeApiEnabled()) {
      setYtSearchResults([]);
      return;
    }
    let cancelled = false;
    setIsSearchingYt(true);
    searchYouTubeVideos(q, 12)
      .then((results) => {
        if (!cancelled) setYtSearchResults(results);
      })
      .finally(() => {
        if (!cancelled) setIsSearchingYt(false);
      });
    return () => {
      cancelled = true;
    };
  }, [searchQuery]);

  const displayedVideos =
    searchQuery?.trim() && ytSearchResults.length > 0
      ? [...ytSearchResults, ...videos]
      : videos;

  return (
    <div className="home-page animate-fadeIn">
      <CategoryPills
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <VideoGrid
        videos={displayedVideos}
        isLoading={isLoading || isSearchingYt}
        isLoadingMore={isLoadingMore}
      />

      {/* Infinite Scroll Sentinel */}
      <div ref={sentinelRef} className="home-page__sentinel">
        {isLoadingMore && (
          <div className="home-page__loading-indicator">
            <Loader2 size={24} className="home-page__spinner" />
            <span>Loading more videos...</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;
