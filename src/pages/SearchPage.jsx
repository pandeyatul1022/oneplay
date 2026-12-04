import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Film, CheckCircle2, SlidersHorizontal } from 'lucide-react';
import { mockVideos } from '../services/mockData.js';
import { formatDuration, formatTimeAgo } from '../utils/formatTime.js';
import { formatViews } from '../utils/formatNumber.js';
import { useApp } from '../store/AppContext.jsx';
import './SearchPage.css';

function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const { userVideos = [] } = useApp();

  const [showFilters, setShowFilters] = useState(false);
  const [durationFilter, setDurationFilter] = useState('all'); // all, short, medium, long
  const [sortBy, setSortBy] = useState('relevance'); // relevance, views, date

  const allVideos = [...userVideos, ...mockVideos];

  let results = allVideos.filter((v) => {
    if (!query.trim()) return true;
    const lower = query.toLowerCase().trim();
    const tokens = lower.split(/\s+/).filter(Boolean);
    const content = `${v.title} ${v.description} ${v.category} ${v.channel?.name || ''}`.toLowerCase();

    // Direct match OR all tokens present in content
    return content.includes(lower) || tokens.every((token) => content.includes(token));
  });

  // Apply Duration Filter
  if (durationFilter === 'short') {
    results = results.filter((v) => v.duration < 240); // < 4 mins
  } else if (durationFilter === 'medium') {
    results = results.filter((v) => v.duration >= 240 && v.duration <= 1200); // 4-20 mins
  } else if (durationFilter === 'long') {
    results = results.filter((v) => v.duration > 1200); // > 20 mins
  }

  // Apply Sorting
  if (sortBy === 'relevance' && query.trim()) {
    const lower = query.toLowerCase().trim();
    results = [...results].sort((a, b) => {
      const aTitle = a.title.toLowerCase();
      const bTitle = b.title.toLowerCase();
      const aScore = aTitle.startsWith(lower) ? 2 : aTitle.includes(lower) ? 1 : 0;
      const bScore = bTitle.startsWith(lower) ? 2 : bTitle.includes(lower) ? 1 : 0;
      if (bScore !== aScore) return bScore - aScore;
      return b.views - a.views;
    });
  } else if (sortBy === 'views') {
    results = [...results].sort((a, b) => b.views - a.views);
  } else if (sortBy === 'date') {
    results = [...results].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  return (
    <div className="search-page animate-fadeIn">
      <div className="search-page__header">
        <div className="search-page__header-left">
          <Search size={22} color="var(--color-primary)" />
          <h2>
            {query ? (
              <>
                Results for <span className="search-page__query">"{query}"</span>
              </>
            ) : (
              'All Videos'
            )}
          </h2>
          <span className="search-page__count">({results.length} found)</span>
        </div>

        <button
          type="button"
          className={`search-filter-toggle-btn ${
            showFilters ? 'search-filter-toggle-btn--active' : ''
          }`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal size={16} />
          <span>Filters</span>
        </button>
      </div>

      {/* Collapsible Search Filters Panel */}
      {showFilters && (
        <div className="search-filters-panel">
          <div className="search-filter-group">
            <span className="search-filter-group-title">Duration</span>
            <button
              type="button"
              className={`search-filter-pill ${
                durationFilter === 'all' ? 'search-filter-pill--active' : ''
              }`}
              onClick={() => setDurationFilter('all')}
            >
              Any Duration
            </button>
            <button
              type="button"
              className={`search-filter-pill ${
                durationFilter === 'short' ? 'search-filter-pill--active' : ''
              }`}
              onClick={() => setDurationFilter('short')}
            >
              Under 4 minutes
            </button>
            <button
              type="button"
              className={`search-filter-pill ${
                durationFilter === 'medium' ? 'search-filter-pill--active' : ''
              }`}
              onClick={() => setDurationFilter('medium')}
            >
              4 – 20 minutes
            </button>
            <button
              type="button"
              className={`search-filter-pill ${
                durationFilter === 'long' ? 'search-filter-pill--active' : ''
              }`}
              onClick={() => setDurationFilter('long')}
            >
              Over 20 minutes
            </button>
          </div>

          <div className="search-filter-group">
            <span className="search-filter-group-title">Sort By</span>
            <button
              type="button"
              className={`search-filter-pill ${
                sortBy === 'relevance' ? 'search-filter-pill--active' : ''
              }`}
              onClick={() => setSortBy('relevance')}
            >
              Relevance
            </button>
            <button
              type="button"
              className={`search-filter-pill ${
                sortBy === 'views' ? 'search-filter-pill--active' : ''
              }`}
              onClick={() => setSortBy('views')}
            >
              View count
            </button>
            <button
              type="button"
              className={`search-filter-pill ${
                sortBy === 'date' ? 'search-filter-pill--active' : ''
              }`}
              onClick={() => setSortBy('date')}
            >
              Upload date
            </button>
          </div>
        </div>
      )}

      {results.length === 0 ? (
        <div className="search-page__empty">
          <Film size={48} className="search-page__empty-icon" />
          <h3>No results found</h3>
          <p>Try searching for keywords like "Coding", "React", "Gaming", or adjust your filters.</p>
        </div>
      ) : (
        <div className="search-results-list">
          {results.map((video) => (
            <Link key={video.id} to={`/watch/${video.id}`} className="search-result-card">
              <div className="search-result-card__thumbnail-wrapper">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="search-result-card__thumbnail"
                />
                <span className="search-result-card__duration">
                  {formatDuration(video.duration)}
                </span>
              </div>

              <div className="search-result-card__info">
                <h3 className="search-result-card__title" title={video.title}>
                  {video.title}
                </h3>
                <div className="search-result-card__meta">
                  <span>{formatViews(video.views)}</span>
                  <span>•</span>
                  <span>{formatTimeAgo(video.createdAt)}</span>
                </div>

                <div className="search-result-card__channel">
                  <img
                    src={video.channel.avatar}
                    alt={video.channel.name}
                    className="search-result-card__avatar"
                  />
                  <span>{video.channel.name}</span>
                  {video.channel.verified && (
                    <CheckCircle2 size={13} className="search-result-card__verified" />
                  )}
                </div>

                <p className="search-result-card__desc text-truncate-2">
                  {video.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchPage;
