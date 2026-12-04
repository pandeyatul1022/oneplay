import { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import { CategoryPills, VideoGrid, useVideoFeed } from '../features/video-feed/index.js';
import './HomePage.css';

function HomePage() {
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

  return (
    <div className="home-page animate-fadeIn">
      <CategoryPills
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <VideoGrid
        videos={videos}
        isLoading={isLoading}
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
