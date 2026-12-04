import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Bookmark,
  ThumbsUp,
  History,
  Film,
  Trash2,
  Plus,
  Play,
  ListVideo,
  Lock,
  Globe,
  ArrowLeft,
  Clock,
  MoreVertical,
  ArrowDownToLine
} from 'lucide-react';
import { useApp } from '../store/AppContext.jsx';
import { VideoGrid } from '../features/video-feed/index.js';
import { CreatePlaylistModal } from '../features/playlists/index.js';
import { getDownloadedVideos, deleteDownloadedVideo } from '../services/videoStorage.js';
import { formatDuration, formatTimeAgo } from '../utils/formatTime.js';
import './PlaylistsPage.css';

function PlaylistsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    savedVideos = [],
    likedVideos = [],
    watchHistory = [],
    clearWatchHistory,
    playlists = [],
    deletePlaylist,
    removeVideoFromPlaylist,
  } = useApp();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(null);
  const [downloadedVideos, setDownloadedVideos] = useState([]);

  useEffect(() => {
    getDownloadedVideos().then(setDownloadedVideos);
    const handleDownloadChange = () => {
      getDownloadedVideos().then(setDownloadedVideos);
    };
    window.addEventListener('oneplay_download_changed', handleDownloadChange);
    return () => window.removeEventListener('oneplay_download_changed', handleDownloadChange);
  }, []);

  const handleClearAllDownloads = async () => {
    if (window.confirm('Delete all offline downloaded videos from your local device?')) {
      for (const v of downloadedVideos) {
        await deleteDownloadedVideo(v.id);
      }
      setDownloadedVideos([]);
    }
  };

  const isLiked = location.pathname === '/liked';
  const isHistory = location.pathname === '/history';
  const isWatchLater = location.pathname === '/watch-later';
  const isDownloads = location.pathname === '/downloads';
  const isAllPlaylists = location.pathname === '/playlists';

  // ── 1. If on Dedicated System Page (/liked, /history, /watch-later, /downloads) ──
  if (isLiked || isHistory || isWatchLater || isDownloads) {
    let title = 'Watch Later';
    let Icon = Clock;
    let list = savedVideos;

    if (isLiked) {
      title = 'Liked Videos';
      Icon = ThumbsUp;
      list = likedVideos;
    } else if (isHistory) {
      title = 'Watch History';
      Icon = History;
      list = watchHistory;
    } else if (isDownloads) {
      title = 'Offline Downloads';
      Icon = ArrowDownToLine;
      list = downloadedVideos;
    }

    return (
      <div className="playlists-page animate-fadeIn">
        <div className="playlists-header">
          <div className="playlists-header__left">
            <div className="playlists-icon-bubble">
              <Icon size={24} />
            </div>
            <div>
              <h1 className="playlists-title">{title}</h1>
              <span className="playlists-count">{list.length} videos</span>
            </div>
          </div>

          <div className="playlists-header__actions">
            {isHistory && list.length > 0 && (
              <button
                type="button"
                className="playlists-clear-btn"
                onClick={clearWatchHistory}
                title="Clear all watch history"
              >
                <Trash2 size={16} />
                <span>Clear all history</span>
              </button>
            )}
            {isDownloads && list.length > 0 && (
              <button
                type="button"
                className="playlists-clear-btn"
                onClick={handleClearAllDownloads}
                title="Delete all offline downloaded videos"
              >
                <Trash2 size={16} />
                <span>Clear all downloads</span>
              </button>
            )}
            <Link to="/playlists" className="playlists-back-link">
              <ListVideo size={16} />
              <span>All Playlists</span>
            </Link>
          </div>
        </div>

        <div className="playlists-content">
          {list.length === 0 ? (
            <div className="playlists-empty">
              <Film size={48} opacity={0.4} />
              <h3>
                {isHistory
                  ? 'No watch history yet'
                  : isDownloads
                  ? 'No offline videos downloaded'
                  : 'No videos here yet'}
              </h3>
              <p>
                {isHistory
                  ? 'Videos you watch will appear here with your watch progress.'
                  : isDownloads
                  ? 'Click "Download" on any video player action bar to save it for offline playback.'
                  : 'Save videos from the watch page to build your library.'}
              </p>
            </div>
          ) : (
            <VideoGrid videos={list} />
          )}
        </div>
      </div>
    );
  }

  // ── 2. If Viewing a Specific Custom Playlist Detail ──
  const activePlaylist = playlists.find((p) => p.id === selectedPlaylistId);

  if (activePlaylist) {
    const firstVideo = activePlaylist.videos[0];
    const coverImage =
      firstVideo?.thumbnail ||
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80';

    const handlePlayAll = () => {
      if (firstVideo) {
        navigate(`/watch/${firstVideo.id}?list=${activePlaylist.id}&index=0`);
      }
    };

    const handleDelete = () => {
      if (window.confirm(`Delete playlist "${activePlaylist.name}"?`)) {
        deletePlaylist(activePlaylist.id);
        setSelectedPlaylistId(null);
      }
    };

    return (
      <div className="playlist-detail-page animate-fadeIn">
        <button
          type="button"
          className="playlist-detail__back-btn"
          onClick={() => setSelectedPlaylistId(null)}
        >
          <ArrowLeft size={18} />
          <span>Back to All Playlists</span>
        </button>

        <div className="playlist-detail__layout">
          {/* Left Column: Playlist Card/Banner */}
          <div className="playlist-detail__card">
            <div className="playlist-detail__cover-wrap">
              <img
                src={coverImage}
                alt={activePlaylist.name}
                className="playlist-detail__cover"
              />
              <div className="playlist-detail__badge-overlay">
                <ListVideo size={16} />
                <span>{activePlaylist.videos.length} videos</span>
              </div>
            </div>

            <h2 className="playlist-detail__title">{activePlaylist.name}</h2>

            <div className="playlist-detail__meta">
              <span className="playlist-detail__privacy">
                {activePlaylist.privacy === 'private' ? (
                  <>
                    <Lock size={14} /> Private
                  </>
                ) : (
                  <>
                    <Globe size={14} /> Public
                  </>
                )}
              </span>
              <span>•</span>
              <span>{activePlaylist.videos.length} videos</span>
            </div>

            {activePlaylist.description && (
              <p className="playlist-detail__desc">{activePlaylist.description}</p>
            )}

            <div className="playlist-detail__actions">
              <button
                type="button"
                className="playlist-detail__play-all-btn"
                onClick={handlePlayAll}
                disabled={activePlaylist.videos.length === 0}
              >
                <Play size={18} fill="currentColor" />
                <span>Play all</span>
              </button>
              <button
                type="button"
                className="playlist-detail__delete-btn"
                onClick={handleDelete}
                title="Delete Playlist"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>

          {/* Right Column: Video List */}
          <div className="playlist-detail__list">
            {activePlaylist.videos.length === 0 ? (
              <div className="playlists-empty">
                <Film size={48} opacity={0.4} />
                <h3>No videos in this playlist yet</h3>
                <p>
                  Click "Save" on any video and check "{activePlaylist.name}" to add videos here.
                </p>
                <Link to="/" className="playlist-detail__browse-btn">
                  Browse Videos
                </Link>
              </div>
            ) : (
              <div className="playlist-video-rows">
                {activePlaylist.videos.map((vid, index) => (
                  <div key={vid.id} className="playlist-video-row">
                    <span className="playlist-video-row__index">{index + 1}</span>

                    <Link
                      to={`/watch/${vid.id}?list=${activePlaylist.id}&index=${index}`}
                      className="playlist-video-row__thumb-link"
                    >
                      <img
                        src={vid.thumbnail}
                        alt={vid.title}
                        className="playlist-video-row__thumb"
                      />
                      <span className="playlist-video-row__duration">
                        {formatDuration(vid.duration || 180)}
                      </span>
                    </Link>

                    <div className="playlist-video-row__info">
                      <Link
                        to={`/watch/${vid.id}?list=${activePlaylist.id}&index=${index}`}
                        className="playlist-video-row__title text-truncate"
                      >
                        {vid.title}
                      </Link>
                      <span className="playlist-video-row__channel">
                        {vid.channel?.name || 'OnePlay Creator'}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="playlist-video-row__remove-btn"
                      onClick={() => removeVideoFromPlaylist(activePlaylist.id, vid.id)}
                      title="Remove from playlist"
                      aria-label="Remove video"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── 3. Main Playlists Dashboard (/playlists) ──
  return (
    <div className="playlists-page animate-fadeIn">
      <div className="playlists-header">
        <div className="playlists-header__left">
          <div className="playlists-icon-bubble">
            <ListVideo size={24} />
          </div>
          <div>
            <h1 className="playlists-title">Playlists</h1>
            <span className="playlists-count">
              {playlists.length + 3} collections available
            </span>
          </div>
        </div>

        <button
          type="button"
          className="playlists-create-btn"
          onClick={() => setIsCreateModalOpen(true)}
        >
          <Plus size={18} />
          <span>New Playlist</span>
        </button>
      </div>

      {/* System Playlists Row */}
      <div className="playlists-section">
        <h2 className="playlists-section__title">Default Collections</h2>
        <div className="playlists-grid">
          {/* Liked Videos */}
          <div
            className="playlist-card playlist-card--system"
            onClick={() => navigate('/liked')}
          >
            <div className="playlist-card__cover-wrap">
              <img
                src={
                  likedVideos[0]?.thumbnail ||
                  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80'
                }
                alt="Liked Videos"
                className="playlist-card__cover"
              />
              <div className="playlist-card__overlay">
                <ThumbsUp size={20} />
                <span>{likedVideos.length} videos</span>
              </div>
            </div>
            <div className="playlist-card__info">
              <h3 className="playlist-card__title">Liked Videos</h3>
              <span className="playlist-card__sub">Auto-updated</span>
            </div>
          </div>

          {/* Watch Later */}
          <div
            className="playlist-card playlist-card--system"
            onClick={() => navigate('/watch-later')}
          >
            <div className="playlist-card__cover-wrap">
              <img
                src={
                  savedVideos[0]?.thumbnail ||
                  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80'
                }
                alt="Watch Later"
                className="playlist-card__cover"
              />
              <div className="playlist-card__overlay">
                <Clock size={20} />
                <span>{savedVideos.length} videos</span>
              </div>
            </div>
            <div className="playlist-card__info">
              <h3 className="playlist-card__title">Watch Later</h3>
              <span className="playlist-card__sub">Private library</span>
            </div>
          </div>

          {/* Watch History */}
          <div
            className="playlist-card playlist-card--system"
            onClick={() => navigate('/history')}
          >
            <div className="playlist-card__cover-wrap">
              <img
                src={
                  watchHistory[0]?.thumbnail ||
                  'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80'
                }
                alt="Watch History"
                className="playlist-card__cover"
              />
              <div className="playlist-card__overlay">
                <History size={20} />
                <span>{watchHistory.length} videos</span>
              </div>
            </div>
            <div className="playlist-card__info">
              <h3 className="playlist-card__title">Watch History</h3>
              <span className="playlist-card__sub">Recent views</span>
            </div>
          </div>

          {/* Downloads (Offline) */}
          <div
            className="playlist-card playlist-card--system"
            onClick={() => navigate('/downloads')}
          >
            <div className="playlist-card__cover-wrap">
              <img
                src={
                  downloadedVideos[0]?.thumbnail ||
                  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80'
                }
                alt="Offline Downloads"
                className="playlist-card__cover"
              />
              <div className="playlist-card__overlay">
                <ArrowDownToLine size={20} />
                <span>{downloadedVideos.length} offline</span>
              </div>
            </div>
            <div className="playlist-card__info">
              <h3 className="playlist-card__title">Downloads</h3>
              <span className="playlist-card__sub">
                {downloadedVideos.length > 0
                  ? `${downloadedVideos.length} offline ready`
                  : 'Play offline without internet'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* User Custom Playlists Section */}
      <div className="playlists-section">
        <div className="playlists-section__header">
          <h2 className="playlists-section__title">Custom Playlists</h2>
          <span className="playlists-count">{playlists.length} playlists</span>
        </div>

        {playlists.length === 0 ? (
          <div className="playlists-empty">
            <ListVideo size={48} opacity={0.3} color="var(--color-primary)" />
            <h3>No custom playlists created</h3>
            <p>Create playlists to group videos by topic, mood, or study goals.</p>
            <button
              type="button"
              className="playlists-create-btn"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Plus size={18} />
              <span>Create Your First Playlist</span>
            </button>
          </div>
        ) : (
          <div className="playlists-grid">
            {playlists.map((pl) => {
              const cover =
                pl.videos[0]?.thumbnail ||
                'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80';

              return (
                <div
                  key={pl.id}
                  className="playlist-card"
                  onClick={() => setSelectedPlaylistId(pl.id)}
                >
                  <div className="playlist-card__cover-wrap">
                    <img src={cover} alt={pl.name} className="playlist-card__cover" />
                    <div className="playlist-card__overlay">
                      <ListVideo size={18} />
                      <span>{pl.videos?.length || 0} videos</span>
                    </div>
                  </div>

                  <div className="playlist-card__info">
                    <div className="playlist-card__title-row">
                      <h3 className="playlist-card__title text-truncate">{pl.name}</h3>
                      {pl.privacy === 'private' ? (
                        <Lock size={13} className="playlist-card__lock-icon" />
                      ) : (
                        <Globe size={13} className="playlist-card__globe-icon" />
                      )}
                    </div>
                    <span className="playlist-card__sub">
                      {pl.videos?.length || 0} videos • Click to view
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Playlist Modal */}
      <CreatePlaylistModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
}

export default PlaylistsPage;
