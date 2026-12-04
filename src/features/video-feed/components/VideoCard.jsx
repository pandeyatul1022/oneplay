import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  MoreVertical,
  Bookmark,
  Share2,
  EyeOff,
  Check,
  ListPlus,
  UserX,
  ListStart,
  VolumeX,
  Flag
} from 'lucide-react';
import { formatDuration, formatTimeAgo } from '../../../utils/formatTime.js';
import { formatViews } from '../../../utils/formatNumber.js';
import { useApp } from '../../../store/AppContext.jsx';
import { SaveToPlaylistModal } from '../../playlists/index.js';
import ReportModal from '../../../components/common/ReportModal/ReportModal.jsx';
import { getVideoUrl } from '../../../services/videoStorage.js';
import './VideoCard.css';

function VideoCard({ video, onDismissVideo, onDismissChannel }) {
  const navigate = useNavigate();
  const {
    watchHistory = [],
    toggleSaveVideo,
    savedVideos = [],
    showToast,
    addToQueue,
  } = useApp();

  const [isHovered, setIsHovered] = useState(false);
  const [showPreviewVideo, setShowPreviewVideo] = useState(false);
  const [previewSrc, setPreviewSrc] = useState(null);
  const [previewProgress, setPreviewProgress] = useState(0);
  const [showMenu, setShowMenu] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const hoverTimerRef = useRef(null);
  const menuWrapperRef = useRef(null);
  const videoElemRef = useRef(null);

  const historyEntry = watchHistory.find((h) => h.id === video.id);
  const progressPercent = historyEntry ? historyEntry.progressPercent : 0;
  const isSaved = savedVideos.some((v) => v.id === video.id);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuWrapperRef.current && !menuWrapperRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  // Resolve preview video source (support IndexedDB & direct mp4)
  useEffect(() => {
    let isCancelled = false;
    const rawUrl = video.previewUrl || video.downloadUrl || video.videoUrl;

    if (rawUrl && rawUrl.startsWith('indexeddb://')) {
      getVideoUrl(video.id).then((blobUrl) => {
        if (!isCancelled && blobUrl) {
          setPreviewSrc(blobUrl);
        }
      });
    } else {
      setPreviewSrc(rawUrl);
    }

    return () => {
      isCancelled = true;
    };
  }, [video]);

  // Hover auto-preview logic: trigger after 600ms
  const handleMouseEnter = () => {
    setIsHovered(true);
    hoverTimerRef.current = setTimeout(() => {
      setShowPreviewVideo(true);
    }, 600);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setShowPreviewVideo(false);
    setPreviewProgress(0);
  };

  const handlePreviewTimeUpdate = (e) => {
    const el = e.target;
    if (el.duration) {
      setPreviewProgress((el.currentTime / el.duration) * 100);
    }
  };

  const handleCardClick = (e) => {
    // If modal is open or clicking menu, don't navigate
    if (isSaveModalOpen || isReportModalOpen) return;
    if (menuWrapperRef.current && menuWrapperRef.current.contains(e.target)) {
      return;
    }
    navigate(`/watch/${video.id}`);
  };

  const handleToggleSave = (e) => {
    e.stopPropagation();
    toggleSaveVideo(video);
    setShowMenu(false);
  };

  const handleAddToQueue = (e) => {
    e.stopPropagation();
    if (addToQueue) {
      addToQueue(video);
    }
    setShowMenu(false);
  };

  const handleCopyLink = (e) => {
    e.stopPropagation();
    const url = `${window.location.origin}/watch/${video.id}`;
    navigator.clipboard?.writeText?.(url);
    showToast('Video link copied to clipboard!', 'success');
    setShowMenu(false);
  };

  const handleDismiss = (e) => {
    e.stopPropagation();
    setIsDismissed(true);
    if (onDismissVideo) {
      onDismissVideo(video.id);
    }
    showToast('Video marked as Not Interested', 'info');
    setShowMenu(false);
  };

  const handleDismissChannel = (e) => {
    e.stopPropagation();
    setIsDismissed(true);
    if (onDismissChannel) {
      onDismissChannel(video.channel?.name || video.channel?.id);
    }
    showToast(`Will not recommend "${video.channel?.name}" again`, 'info');
    setShowMenu(false);
  };

  if (isDismissed) return null;

  return (
    <div
      className={`video-card ${showMenu ? 'video-card--menu-open' : ''}`}
      onClick={handleCardClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="video-card__thumbnail-wrapper">
        <img
          src={video.thumbnail}
          alt={video.title}
          className={`video-card__thumbnail ${showPreviewVideo ? 'video-card__thumbnail--hidden' : ''}`}
          loading="lazy"
        />

        {/* Hover Muted Auto-Preview Video */}
        {showPreviewVideo && previewSrc && (
          <div className="video-card__preview-container">
            <video
              ref={videoElemRef}
              src={previewSrc}
              muted
              defaultMuted
              autoPlay
              loop
              playsInline
              onLoadedMetadata={(e) => {
                e.target.muted = true;
                e.target.play().catch(() => {});
              }}
              onTimeUpdate={handlePreviewTimeUpdate}
              onError={() => setShowPreviewVideo(false)}
              className="video-card__preview-video"
            />
            <div className="video-card__preview-badge">
              <VolumeX size={12} />
              <span>Preview</span>
            </div>
            {/* Live Hover Scrubber Line */}
            <div className="video-card__preview-scrubber">
              <div
                className="video-card__preview-scrubber-bar"
                style={{ width: `${previewProgress}%` }}
              />
            </div>
          </div>
        )}

        <span className="video-card__duration">
          {formatDuration(video.duration)}
        </span>

        {/* Watch History Red Progress Bar */}
        {progressPercent > 2 && (
          <div className="video-card__progress-container">
            <div
              className="video-card__progress-bar"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>

      <div className="video-card__info">
        <img
          src={video.channel.avatar}
          alt={video.channel.name}
          className="video-card__avatar"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/channel/${video.channel.id}`);
          }}
        />

        <div className="video-card__meta">
          <div className="video-card__header-row">
            <h3 className="video-card__title text-truncate-2" title={video.title}>
              {video.title}
            </h3>

            {/* 3-Dots Quick Action Menu */}
            <div ref={menuWrapperRef} className="video-card__menu-anchor">
              <button
                type="button"
                className={`video-card__more-btn ${showMenu ? 'video-card__more-btn--active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                aria-label="More actions"
                title="Options"
              >
                <MoreVertical size={16} />
              </button>

              {showMenu && (
                <div
                  className="video-card__menu-dropdown animate-fadeIn"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="video-card__menu-item"
                    onClick={handleToggleSave}
                  >
                    {isSaved ? (
                      <Check size={15} color="var(--color-primary)" />
                    ) : (
                      <Bookmark size={15} />
                    )}
                    <span>{isSaved ? 'Saved in Watch Later' : 'Save to Watch Later'}</span>
                  </button>

                  <button
                    type="button"
                    className="video-card__menu-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenu(false);
                      setIsSaveModalOpen(true);
                    }}
                  >
                    <ListPlus size={15} />
                    <span>Save to playlist</span>
                  </button>

                  <button
                    type="button"
                    className="video-card__menu-item"
                    onClick={handleAddToQueue}
                  >
                    <ListStart size={15} />
                    <span>Add to queue</span>
                  </button>

                  <button
                    type="button"
                    className="video-card__menu-item"
                    onClick={handleCopyLink}
                  >
                    <Share2 size={15} />
                    <span>Copy link</span>
                  </button>

                  <div className="video-card__menu-divider" />

                  <button
                    type="button"
                    className="video-card__menu-item video-card__menu-item--muted"
                    onClick={handleDismiss}
                  >
                    <EyeOff size={15} />
                    <span>Not interested</span>
                  </button>

                  <button
                    type="button"
                    className="video-card__menu-item video-card__menu-item--muted"
                    onClick={handleDismissChannel}
                  >
                    <UserX size={15} />
                    <span>Don't recommend channel</span>
                  </button>

                  <div className="video-card__menu-divider" />

                  <button
                    type="button"
                    className="video-card__menu-item video-card__menu-item--muted"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenu(false);
                      setIsReportModalOpen(true);
                    }}
                  >
                    <Flag size={15} />
                    <span>Report</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="video-card__channel-name">
            <span>{video.channel.name}</span>
            {video.channel.verified && (
              <CheckCircle2 size={14} className="video-card__verified" />
            )}
          </div>
          <div className="video-card__details">
            <span>{formatViews(video.views)}</span>
            <span className="video-card__dot">•</span>
            <span>{formatTimeAgo(video.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Save to Playlist Modal */}
      <SaveToPlaylistModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        video={video}
      />

      {/* Report Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        targetType="video"
        targetTitle={video.title}
        targetId={video.id}
      />
    </div>
  );
}

export default VideoCard;
