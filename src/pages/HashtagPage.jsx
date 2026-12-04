import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Hash, Sparkles, TrendingUp, Film, Clock } from 'lucide-react';
import { VideoGrid } from '../features/video-feed/index.js';
import { mockVideos } from '../services/mockData.js';
import { useApp } from '../store/AppContext.jsx';
import './HashtagPage.css';

export default function HashtagPage() {
  const { tag } = useParams();
  const { userVideos = [], mockVideos: appMockVideos = mockVideos } = useApp();
  const [sortBy, setSortBy] = useState('popular'); // 'popular' | 'latest'

  const cleanTag = (tag || '').replace(/^#/, '').trim().toLowerCase();

  const allVideos = useMemo(() => {
    return [...appMockVideos, ...userVideos];
  }, [appMockVideos, userVideos]);

  // Find matching videos
  const matchingVideos = useMemo(() => {
    if (!cleanTag) return [];

    return allVideos.filter((video) => {
      const titleMatch = video.title?.toLowerCase().includes(`#${cleanTag}`) ||
        video.title?.toLowerCase().includes(cleanTag);
      const descMatch = video.description?.toLowerCase().includes(`#${cleanTag}`);
      const categoryMatch = video.category?.toLowerCase() === cleanTag;
      const tagsMatch = Array.isArray(video.tags) &&
        video.tags.some((t) => t.toLowerCase().replace(/^#/, '') === cleanTag);

      return titleMatch || descMatch || categoryMatch || tagsMatch;
    });
  }, [allVideos, cleanTag]);

  // Unique channels count
  const channelCount = useMemo(() => {
    const channelNames = new Set(
      matchingVideos.map((v) => v.channel?.name).filter(Boolean)
    );
    return channelNames.size;
  }, [matchingVideos]);

  // Sorted videos
  const sortedVideos = useMemo(() => {
    const list = [...matchingVideos];
    if (sortBy === 'popular') {
      return list.sort((a, b) => (b.views || 0) - (a.views || 0));
    }
    if (sortBy === 'latest') {
      return list.sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
    return list;
  }, [matchingVideos, sortBy]);

  return (
    <div className="hashtag-page animate-fadeIn">
      {/* Hashtag Header Banner */}
      <header className="hashtag-header">
        <div className="hashtag-badge-icon">
          <Hash size={36} />
        </div>
        <div className="hashtag-info">
          <h1 className="hashtag-title">#{cleanTag}</h1>
          <div className="hashtag-stats">
            <span>{matchingVideos.length} {matchingVideos.length === 1 ? 'video' : 'videos'}</span>
            <span>•</span>
            <span>{channelCount} {channelCount === 1 ? 'channel' : 'channels'}</span>
          </div>
          <p className="hashtag-description">
            Discover community discussions, tutorials, and trending videos tagged with #{cleanTag} on OnePlay.
          </p>
        </div>
      </header>

      {/* Filter / Sort Row */}
      {matchingVideos.length > 0 && (
        <div className="hashtag-toolbar">
          <span className="hashtag-results-count">
            Top results for #{cleanTag}
          </span>
          <div className="hashtag-sort-tabs">
            <button
              type="button"
              className={`hashtag-sort-btn ${sortBy === 'popular' ? 'hashtag-sort-btn--active' : ''}`}
              onClick={() => setSortBy('popular')}
            >
              <TrendingUp size={15} />
              <span>Most Popular</span>
            </button>
            <button
              type="button"
              className={`hashtag-sort-btn ${sortBy === 'latest' ? 'hashtag-sort-btn--active' : ''}`}
              onClick={() => setSortBy('latest')}
            >
              <Clock size={15} />
              <span>Latest</span>
            </button>
          </div>
        </div>
      )}

      {/* Video Results Grid */}
      <main className="hashtag-content">
        {matchingVideos.length > 0 ? (
          <VideoGrid videos={sortedVideos} />
        ) : (
          <div className="hashtag-empty">
            <Film size={48} className="hashtag-empty-icon" />
            <h2>No videos found for #{cleanTag}</h2>
            <p>
              Be the first creator to upload a video tagged with #{cleanTag}!
            </p>
            <Link to="/" className="hashtag-empty-btn">
              Explore Trending
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

