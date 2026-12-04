import { useState, useRef, useEffect } from 'react';
import {
  Video,
  BarChart2,
  Users,
  Eye,
  Clock,
  ThumbsUp,
  Trash2,
  Edit2,
  Save,
  Palette,
  Check,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import { useApp } from '../store/AppContext.jsx';
import { formatViews } from '../utils/formatNumber.js';
import { formatTimeAgo } from '../utils/formatTime.js';
import { useModalAccessibility } from '../hooks/useModalAccessibility.js';
import './StudioPage.css';

function StudioPage() {
  const {
    currentUser,
    updateChannelProfile,
    userVideos,
    deleteUserVideo,
    updateUserVideo
  } = useApp();

  const [activeTab, setActiveTab] = useState('dashboard');

  // Customization state
  const [name, setName] = useState(currentUser.name);
  const [handle, setHandle] = useState(currentUser.handle);
  const [bio, setBio] = useState(currentUser.bio);
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatar);
  const [bannerUrl, setBannerUrl] = useState(currentUser.banner);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Sync state whenever currentUser changes (e.g. user login/switch)
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setHandle(currentUser.handle || '');
      setBio(currentUser.bio || '');
      setAvatarUrl(currentUser.avatar || '');
      setBannerUrl(currentUser.banner || '');
    }
  }, [currentUser]);

  // Edit Video state
  const [editingVideo, setEditingVideo] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const editModalRef = useModalAccessibility(Boolean(editingVideo), () => setEditingVideo(null));

  // Analytics Chart state
  const [timeRange, setTimeRange] = useState('28d');
  const [activeMetric, setActiveMetric] = useState('views');
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const chartSvgRef = useRef(null);

  // 48-Hour Real-Time Hourly Data
  const [hoveredHourIndex, setHoveredHourIndex] = useState(null);

  const HOURLY_DATA_48 = Array.from({ length: 48 }, (_, i) => {
    const hourAgo = 47 - i;
    const base = 260 + Math.sin(i * 0.45) * 140 + (i > 34 ? 110 : 0) + (i % 6 === 0 ? 80 : 0);
    const views = Math.max(90, Math.round(base + (i * 3.2)));
    const dateObj = new Date(Date.now() - hourAgo * 3600000);
    const timeStr = dateObj.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const dayStr = hourAgo > 24 ? 'Yesterday' : 'Today';
    return {
      hour: hourAgo,
      label: `${dayStr}, ${timeStr}`,
      views: views,
    };
  });

  const ANALYTICS_DATA = [
    { day: 'Day 1', date: 'Oct 04', views: 1120, hours: 32, rev: 6.8 },
    { day: 'Day 2', date: 'Oct 05', views: 1340, hours: 38, rev: 8.2 },
    { day: 'Day 3', date: 'Oct 06', views: 1210, hours: 35, rev: 7.4 },
    { day: 'Day 4', date: 'Oct 07', views: 1560, hours: 44, rev: 9.8 },
    { day: 'Day 5', date: 'Oct 08', views: 1890, hours: 52, rev: 11.5 },
    { day: 'Day 6', date: 'Oct 09', views: 2420, hours: 68, rev: 15.0 },
    { day: 'Day 7', date: 'Oct 10', views: 2850, hours: 81, rev: 18.2 },
    { day: 'Day 8', date: 'Oct 11', views: 2100, hours: 59, rev: 13.1 },
    { day: 'Day 9', date: 'Oct 12', views: 1750, hours: 49, rev: 10.9 },
    { day: 'Day 10', date: 'Oct 13', views: 1620, hours: 45, rev: 10.1 },
    { day: 'Day 11', date: 'Oct 14', views: 1980, hours: 56, rev: 12.4 },
    { day: 'Day 12', date: 'Oct 15', views: 2240, hours: 63, rev: 14.2 },
    { day: 'Day 13', date: 'Oct 16', views: 2680, hours: 76, rev: 17.1 },
    { day: 'Day 14', date: 'Oct 17', views: 3120, hours: 89, rev: 20.4 },
    { day: 'Day 15', date: 'Oct 18', views: 2900, hours: 82, rev: 18.8 },
    { day: 'Day 16', date: 'Oct 19', views: 2450, hours: 70, rev: 15.6 },
    { day: 'Day 17', date: 'Oct 20', views: 2180, hours: 61, rev: 13.9 },
    { day: 'Day 18', date: 'Oct 21', views: 2540, hours: 72, rev: 16.5 },
    { day: 'Day 19', date: 'Oct 22', views: 2890, hours: 83, rev: 18.7 },
    { day: 'Day 20', date: 'Oct 23', views: 3410, hours: 97, rev: 22.3 },
    { day: 'Day 21', date: 'Oct 24', views: 3750, hours: 108, rev: 25.1 },
    { day: 'Day 22', date: 'Oct 25', views: 3200, hours: 91, rev: 21.0 },
    { day: 'Day 23', date: 'Oct 26', views: 2780, hours: 79, rev: 18.2 },
    { day: 'Day 24', date: 'Oct 27', views: 2950, hours: 84, rev: 19.3 },
    { day: 'Day 25', date: 'Oct 28', views: 3340, hours: 95, rev: 21.8 },
    { day: 'Day 26', date: 'Oct 29', views: 3820, hours: 110, rev: 25.6 },
    { day: 'Day 27', date: 'Oct 30', views: 4210, hours: 122, rev: 28.4 },
    { day: 'Day 28', date: 'Oct 31', views: 4580, hours: 134, rev: 31.2 },
  ];

  const currentChartData = timeRange === '7d' 
    ? ANALYTICS_DATA.slice(-7) 
    : ANALYTICS_DATA;

  // Compute points for SVG (700 x 220)
  const maxVal = Math.max(...currentChartData.map(d => d[activeMetric])) * 1.15;
  const minVal = Math.min(...currentChartData.map(d => d[activeMetric])) * 0.7;
  const svgPoints = currentChartData.map((d, i) => {
    const cx = 45 + (i / (currentChartData.length - 1)) * 635;
    const cy = 180 - ((d[activeMetric] - minVal) / (maxVal - minVal || 1)) * 155;
    return { cx, cy, data: d };
  });

  const linePath = svgPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.cx.toFixed(1)} ${p.cy.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${svgPoints[svgPoints.length - 1].cx.toFixed(1)} 185 L ${svgPoints[0].cx.toFixed(1)} 185 Z`;

  const handleChartMouseMove = (e) => {
    if (!chartSvgRef.current) return;
    const rect = chartSvgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, (x - 45) / (rect.width - 65)));
    const idx = Math.round(ratio * (currentChartData.length - 1));
    setHoveredIndex(Math.max(0, Math.min(currentChartData.length - 1, idx)));
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateChannelProfile({
      name,
      handle,
      bio,
      avatar: avatarUrl,
      banner: bannerUrl
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const startEditVideo = (video) => {
    setEditingVideo(video);
    setEditTitle(video.title);
    setEditDesc(video.description);
  };

  const handleUpdateVideo = (e) => {
    e.preventDefault();
    if (!editingVideo) return;
    updateUserVideo({
      id: editingVideo.id,
      title: editTitle.trim(),
      description: editDesc.trim()
    });
    setEditingVideo(null);
  };

  return (
    <div className="studio-page animate-fadeIn">
      {/* Studio Header */}
      <div className="studio-header">
        <div className="studio-header__left">
          <img src={currentUser.avatar} alt="Creator" className="studio-avatar" />
          <div>
            <h1 className="studio-title">Creator Studio</h1>
            <span className="studio-subtitle">{currentUser.name} ({currentUser.handle})</span>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="studio-nav">
          <button
            className={`studio-nav-btn ${activeTab === 'dashboard' ? 'studio-nav-btn--active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <BarChart2 size={16} />
            <span>Dashboard</span>
          </button>
          <button
            className={`studio-nav-btn ${activeTab === 'content' ? 'studio-nav-btn--active' : ''}`}
            onClick={() => setActiveTab('content')}
          >
            <Video size={16} />
            <span>Content ({userVideos.length})</span>
          </button>
          <button
            className={`studio-nav-btn ${activeTab === 'customization' ? 'studio-nav-btn--active' : ''}`}
            onClick={() => setActiveTab('customization')}
          >
            <Palette size={16} />
            <span>Customization</span>
          </button>
        </div>
      </div>

      {/* Tab: Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="studio-dashboard">
          <div className="studio-stats-grid">
            <div className="studio-stat-card">
              <div className="studio-stat-header">
                <span>Total Views</span>
                <Eye size={18} color="var(--color-primary)" />
              </div>
              <h2 className="studio-stat-val">45,800</h2>
              <span className="studio-stat-trend">↑ +18% this month</span>
            </div>

            <div className="studio-stat-card">
              <div className="studio-stat-header">
                <span>Watch Time (hours)</span>
                <Clock size={18} color="#3ea6ff" />
              </div>
              <h2 className="studio-stat-val">1,240</h2>
              <span className="studio-stat-trend">↑ +12% this month</span>
            </div>

            <div className="studio-stat-card">
              <div className="studio-stat-header">
                <span>Subscribers</span>
                <Users size={18} color="#2ba640" />
              </div>
              <h2 className="studio-stat-val">1,250</h2>
              <span className="studio-stat-trend">↑ +85 new fans</span>
            </div>

            <div className="studio-stat-card">
              <div className="studio-stat-header">
                <span>Total Likes</span>
                <ThumbsUp size={18} color="#f4b400" />
              </div>
              <h2 className="studio-stat-val">3,890</h2>
              <span className="studio-stat-trend">↑ 98.4% ratio</span>
            </div>
          </div>

          {/* 28-Day Interactive Views & Revenue Chart */}
          <div className="studio-chart-card">
            <div className="studio-chart-header">
              <div className="studio-chart-header__left">
                <div className="studio-chart-title-wrap">
                  <TrendingUp size={20} color="var(--color-primary)" />
                  <h3 className="studio-section-title">Channel Analytics & Performance</h3>
                </div>
                <span className="studio-chart-subtitle">
                  {timeRange === '7d' ? 'Last 7 Days' : 'Last 28 Days'} • Live Audience Growth
                </span>
              </div>

              <div className="studio-chart-controls">
                <div className="studio-chart-metric-pills">
                  <button
                    className={`studio-chart-metric-btn ${activeMetric === 'views' ? 'active' : ''}`}
                    onClick={() => setActiveMetric('views')}
                  >
                    Views
                  </button>
                  <button
                    className={`studio-chart-metric-btn ${activeMetric === 'hours' ? 'active' : ''}`}
                    onClick={() => setActiveMetric('hours')}
                  >
                    Watch Time
                  </button>
                  <button
                    className={`studio-chart-metric-btn ${activeMetric === 'rev' ? 'active' : ''}`}
                    onClick={() => setActiveMetric('rev')}
                  >
                    Est. Revenue
                  </button>
                </div>

                <div className="studio-chart-range-pills">
                  <button
                    className={`studio-chart-range-btn ${timeRange === '7d' ? 'active' : ''}`}
                    onClick={() => setTimeRange('7d')}
                  >
                    7D
                  </button>
                  <button
                    className={`studio-chart-range-btn ${timeRange === '28d' ? 'active' : ''}`}
                    onClick={() => setTimeRange('28d')}
                  >
                    28D
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive SVG Chart Container */}
            <div 
              className="studio-chart-container"
              onMouseMove={handleChartMouseMove}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <svg 
                ref={chartSvgRef}
                viewBox="0 0 700 220" 
                className="studio-chart-svg"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="studioChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid guidelines */}
                <line x1="45" y1="25" x2="680" y2="25" stroke="var(--color-border)" strokeDasharray="3 3" opacity="0.6" />
                <line x1="45" y1="105" x2="680" y2="105" stroke="var(--color-border)" strokeDasharray="3 3" opacity="0.6" />
                <line x1="45" y1="185" x2="680" y2="185" stroke="var(--color-border)" strokeWidth="1" />

                {/* Y-axis labels */}
                <text x="10" y="30" fill="var(--color-text-muted)" fontSize="11" fontWeight="500">
                  {activeMetric === 'rev' ? `$${maxVal.toFixed(0)}` : activeMetric === 'hours' ? `${maxVal.toFixed(0)}h` : `${(maxVal / 1000).toFixed(1)}k`}
                </text>
                <text x="10" y="110" fill="var(--color-text-muted)" fontSize="11" fontWeight="500">
                  {activeMetric === 'rev' ? `$${((maxVal + minVal) / 2).toFixed(0)}` : activeMetric === 'hours' ? `${((maxVal + minVal) / 2).toFixed(0)}h` : `${(((maxVal + minVal) / 2) / 1000).toFixed(1)}k`}
                </text>
                <text x="10" y="185" fill="var(--color-text-muted)" fontSize="11" fontWeight="500">
                  0
                </text>

                {/* Gradient area fill */}
                <path d={areaPath} fill="url(#studioChartGrad)" />

                {/* Main line */}
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Hover guide & active point */}
                {hoveredIndex !== null && svgPoints[hoveredIndex] && (
                  <>
                    <line
                      x1={svgPoints[hoveredIndex].cx}
                      y1="20"
                      x2={svgPoints[hoveredIndex].cx}
                      y2="185"
                      stroke="var(--color-primary)"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                    <circle
                      cx={svgPoints[hoveredIndex].cx}
                      cy={svgPoints[hoveredIndex].cy}
                      r="6"
                      fill="var(--color-primary)"
                      stroke="#ffffff"
                      strokeWidth="2.5"
                    />
                  </>
                )}
              </svg>

              {/* Floating Tooltip */}
              {hoveredIndex !== null && svgPoints[hoveredIndex] && (
                <div
                  className="studio-chart-tooltip"
                  style={{
                    left: `${Math.min(88, Math.max(12, (svgPoints[hoveredIndex].cx / 700) * 100))}%`,
                    top: `${Math.max(10, (svgPoints[hoveredIndex].cy / 220) * 100 - 35)}%`
                  }}
                >
                  <div className="studio-chart-tooltip__date">
                    {svgPoints[hoveredIndex].data.date} ({svgPoints[hoveredIndex].data.day})
                  </div>
                  <div className="studio-chart-tooltip__metric">
                    <span className="tooltip-dot" />
                    <strong>{formatViews(svgPoints[hoveredIndex].data.views)} views</strong>
                  </div>
                  <div className="studio-chart-tooltip__sub">
                    <span>⏱ {svgPoints[hoveredIndex].data.hours} hrs</span>
                    <span>💵 ${svgPoints[hoveredIndex].data.rev.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* X Axis Labels */}
            <div className="studio-chart-x-labels">
              <span>{currentChartData[0]?.date}</span>
              <span>{currentChartData[Math.floor(currentChartData.length / 2)]?.date}</span>
              <span>{currentChartData[currentChartData.length - 1]?.date}</span>
            </div>
          </div>

          {/* Real-Time 48-Hour Hourly Histogram Card (YouTube Studio Iconic) */}
          <div className="studio-realtime-card">
            <div className="studio-realtime-header">
              <div className="studio-realtime-title-group">
                <div className="studio-realtime-live-indicator">
                  <span className="live-pulse-dot" />
                  <span className="live-pulse-label">Realtime</span>
                </div>
                <h3 className="studio-section-title">Views • Last 48 Hours</h3>
                <span className="studio-realtime-subtitle">Updating live • Hourly viewer traffic</span>
              </div>

              <div className="studio-realtime-stat-badge">
                <span className="studio-realtime-big-num">
                  {HOURLY_DATA_48.reduce((a, b) => a + b.views, 0).toLocaleString()}
                </span>
                <span className="studio-realtime-stat-label">Total 48h Views</span>
              </div>
            </div>

            {/* 48 Bars Flex Container */}
            <div className="studio-bars-wrapper">
              <div className="studio-bars-grid">
                {HOURLY_DATA_48.map((item, idx) => {
                  const maxH = Math.max(...HOURLY_DATA_48.map((d) => d.views));
                  const heightPercent = Math.max(14, Math.round((item.views / maxH) * 100));
                  const isHovered = hoveredHourIndex === idx;

                  return (
                    <div
                      key={idx}
                      className="studio-bar-col"
                      onMouseEnter={() => setHoveredHourIndex(idx)}
                      onMouseLeave={() => setHoveredHourIndex(null)}
                    >
                      <div className="studio-bar-track">
                        <div
                          className={`studio-bar-fill ${isHovered ? 'studio-bar-fill--active' : ''} ${
                            idx >= 36 ? 'studio-bar-fill--recent' : ''
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Tooltip for Hovered Hour */}
              {hoveredHourIndex !== null && HOURLY_DATA_48[hoveredHourIndex] && (
                <div
                  className="studio-bar-tooltip"
                  style={{
                    left: `${Math.min(88, Math.max(12, ((hoveredHourIndex + 0.5) / 48) * 100))}%`
                  }}
                >
                  <span className="studio-bar-tooltip__time">
                    {HOURLY_DATA_48[hoveredHourIndex].label}
                  </span>
                  <span className="studio-bar-tooltip__val">
                    <strong>{HOURLY_DATA_48[hoveredHourIndex].views.toLocaleString()} views</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Bottom time markers */}
            <div className="studio-bars-footer">
              <span>-48 hours</span>
              <span>-24 hours (Yesterday)</span>
              <span>Now (Live)</span>
            </div>
          </div>

          <div className="studio-recent-section">
            <h3 className="studio-section-title">Latest Published Videos</h3>
            <div className="studio-recent-list">
              {userVideos.slice(0, 3).map((v) => (
                <div key={v.id} className="studio-recent-item">
                  <img src={v.thumbnail} alt={v.title} className="studio-recent-thumb" />
                  <div className="studio-recent-info">
                    <h4 className="studio-recent-title">{v.title}</h4>
                    <span className="studio-recent-meta">
                      {formatViews(v.views)} • {formatTimeAgo(v.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Content Management */}
      {activeTab === 'content' && (
        <div className="studio-content-tab">
          <div className="studio-table-wrapper">
            <table className="studio-table">
              <thead>
                <tr>
                  <th>Video</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Views</th>
                  <th>Likes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {userVideos.map((video) => (
                  <tr key={video.id}>
                    <td className="studio-td-video">
                      <img src={video.thumbnail} alt={video.title} className="studio-td-thumb" />
                      <div className="studio-td-title-col">
                        <span className="studio-td-title text-truncate" title={video.title}>
                          {video.title}
                        </span>
                        <span className="studio-td-desc text-truncate">{video.description}</span>
                      </div>
                    </td>
                    <td>
                      <span className="studio-cat-badge">{video.category}</span>
                    </td>
                    <td className="studio-td-muted">{formatTimeAgo(video.createdAt)}</td>
                    <td>{formatViews(video.views)}</td>
                    <td>{(video.likes || 0).toLocaleString()}</td>
                    <td>
                      <div className="studio-td-actions">
                        <button
                          className="studio-action-icon"
                          onClick={() => startEditVideo(video)}
                          title="Edit video"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="studio-action-icon studio-action-icon--delete"
                          onClick={() => deleteUserVideo(video.id)}
                          title="Delete video"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Channel Customization */}
      {activeTab === 'customization' && (
        <div className="studio-customization-tab">
          <form onSubmit={handleSaveProfile} className="studio-form">
            <div className="studio-form-header">
              <h3>Channel Branding & Info</h3>
              {savedSuccess && (
                <div className="studio-saved-alert">
                  <Check size={16} />
                  <span>Changes saved successfully!</span>
                </div>
              )}
            </div>

            <div className="studio-field">
              <label>Channel Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="studio-field">
              <label>Handle</label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                required
              />
            </div>

            <div className="studio-field">
              <label>Channel Bio / Description</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <div className="studio-field">
              <label>Profile Picture URL</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
              />
            </div>

            <div className="studio-field">
              <label>Channel Banner URL</label>
              <input
                type="url"
                value={bannerUrl}
                onChange={(e) => setBannerUrl(e.target.value)}
              />
            </div>

            <button type="submit" className="studio-save-btn">
              <Save size={16} />
              <span>Save Changes</span>
            </button>
          </form>
        </div>
      )}

      {/* Edit Video Modal */}
      {editingVideo && (
        <div className="studio-modal-overlay" onClick={() => setEditingVideo(null)}>
          <div ref={editModalRef} className="studio-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="edit-video-title">
            <div className="studio-modal-header">
              <h3 id="edit-video-title">Edit Video Details</h3>
              <button type="button" onClick={() => setEditingVideo(null)} aria-label="Close edit video modal">✕</button>
            </div>
            <form onSubmit={handleUpdateVideo} className="studio-modal-form">
              <div className="studio-field">
                <label>Video Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>
              <div className="studio-field">
                <label>Description</label>
                <textarea
                  rows={4}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                />
              </div>
              <div className="studio-modal-footer">
                <button
                  type="button"
                  className="studio-btn-cancel"
                  onClick={() => setEditingVideo(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="studio-save-btn">
                  Update Video
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudioPage;
