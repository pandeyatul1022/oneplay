import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  CheckCircle2,
  Flame,
  Music2,
  Gamepad2,
  Film,
  Sparkles
} from 'lucide-react';
import { formatViews } from '../utils/formatNumber.js';
import { formatTimeAgo } from '../utils/formatTime.js';
import { formatDuration } from '../utils/formatTime.js';
import { mockVideos } from '../services/mockData.js';
import { useApp } from '../store/AppContext.jsx';
import './TrendingPage.css';

const TRENDING_TABS = [
  { id: 'now', label: 'Now', icon: Flame },
  { id: 'music', label: 'Music', icon: Music2 },
  { id: 'gaming', label: 'Gaming', icon: Gamepad2 },
  { id: 'movies', label: 'Movies', icon: Film },
];

/**
 * Simulated trending algorithm:
 * Score = (views weight) + (likes weight) + (recency bonus)
 */
function computeTrendingScore(video) {
  const hoursAgo = (Date.now() - new Date(video.createdAt).getTime()) / 3600000;
  const recencyBonus = Math.max(0, 10000 - hoursAgo * 50);
  return (video.views * 0.0006) + (video.likes * 0.003) + (recencyBonus * 0.1);
}

/**
 * Map categories to tab IDs
 */
function getCategoryTab(category) {
  const lower = (category || '').toLowerCase();
  if (lower.includes('music') || lower.includes('lofi')) return 'music';
  if (lower.includes('gaming') || lower.includes('game')) return 'gaming';
  if (lower.includes('movie') || lower.includes('film') || lower.includes('trailer') || lower.includes('cinema')) return 'movies';
  return 'now';
}

function TrendingPage() {
  const {
    mockVideos: appMockVideos = mockVideos,
    userVideos = [],
    watchHistory = [],
  } = useApp();

  const [activeTab, setActiveTab] = useState('now');

  const allVideos = useMemo(() => [...appMockVideos, ...userVideos], [appMockVideos, userVideos]);

  // Score and rank all videos
  const scoredVideos = useMemo(() => {
    return allVideos
      .map((v) => ({ ...v, trendingScore: computeTrendingScore(v), categoryTab: getCategoryTab(v.category) }))
      .sort((a, b) => b.trendingScore - a.trendingScore);
  }, [allVideos]);

  // Filter by active tab
  const filteredVideos = useMemo(() => {
    if (activeTab === 'now') return scoredVideos;
    return scoredVideos.filter((v) => v.categoryTab === activeTab);
  }, [scoredVideos, activeTab]);

  // "Trending for you" — categories user has watched
  const trendingForYou = useMemo(() => {
    if (watchHistory.length === 0) return [];
    const watchedCategories = new Set(
      watchHistory
        .map((h) => {
          const vid = allVideos.find((v) => v.id === h.id);
          return vid?.category;
        })
        .filter(Boolean)
    );
    return scoredVideos
      .filter((v) => watchedCategories.has(v.category))
      .slice(0, 4);
  }, [watchHistory, allVideos, scoredVideos]);

  return (
    <div className="trending-page animate-fadeIn">
      {/* Page Header */}
      <div className="trending-header">
        <div className="trending-header__title-row">
          <div className="trending-header__icon">
            <Flame size={28} />
          </div>
          <div>
            <h1 className="trending-header__title">Trending</h1>
            <p className="trending-header__subtitle">
              Top videos buzzing on OnePlay right now
            </p>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="trending-tabs">
          {TRENDING_TABS.map((tab) => {
            const IconComp = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`trending-tab ${activeTab === tab.id ? 'trending-tab--active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <IconComp size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Trending Video List */}
      <div className="trending-list">
        {filteredVideos.length === 0 && (
          <div className="trending-empty">
            <TrendingUp size={48} />
            <p>No trending videos in this category yet.</p>
          </div>
        )}

        {filteredVideos.map((video, index) => (
          <Link
            key={video.id}
            to={`/watch/${video.id}`}
            className="trending-card"
          >
            {/* Thumbnail with rank badge */}
            <div className="trending-card__thumb-wrap">
              <img
                src={video.thumbnail}
                alt={video.title}
                className="trending-card__thumb"
                loading="lazy"
              />
              <span className="trending-card__duration">
                {formatDuration(video.duration)}
              </span>
              <span className="trending-card__rank">
                #{index + 1}
              </span>
            </div>

            {/* Video Info */}
            <div className="trending-card__info">
              <h3 className="trending-card__title text-truncate-2">
                {video.title}
              </h3>
              <div className="trending-card__channel">
                <span>{video.channel.name}</span>
                {video.channel.verified && (
                  <CheckCircle2 size={13} className="trending-card__verified" />
                )}
              </div>
              <div className="trending-card__meta">
                <span>{formatViews(video.views)}</span>
                <span className="trending-card__dot">•</span>
                <span>{formatTimeAgo(video.createdAt)}</span>
              </div>
              <p className="trending-card__desc text-truncate">
                {video.description?.split('\n')[0]}
              </p>
              <span className="trending-card__category-chip">
                {video.category}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Trending For You Section */}
      {trendingForYou.length > 0 && activeTab === 'now' && (
        <div className="trending-foryou">
          <div className="trending-foryou__header">
            <Sparkles size={20} />
            <h2>Trending for you</h2>
            <span className="trending-foryou__subtitle">
              Based on your watch history
            </span>
          </div>
          <div className="trending-foryou__grid">
            {trendingForYou.map((video) => (
              <Link
                key={`fy_${video.id}`}
                to={`/watch/${video.id}`}
                className="trending-foryou__card"
              >
                <div className="trending-foryou__thumb-wrap">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="trending-foryou__thumb"
                    loading="lazy"
                  />
                  <span className="trending-card__duration">
                    {formatDuration(video.duration)}
                  </span>
                </div>
                <div className="trending-foryou__info">
                  <h4 className="trending-foryou__title text-truncate-2">
                    {video.title}
                  </h4>
                  <span className="trending-foryou__channel">
                    {video.channel.name}
                  </span>
                  <span className="trending-foryou__views">
                    {formatViews(video.views)} • {formatTimeAgo(video.createdAt)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default TrendingPage;

