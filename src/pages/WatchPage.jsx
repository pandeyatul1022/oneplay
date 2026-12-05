import { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  ThumbsUp,
  ThumbsDown,
  Share2,
  Bookmark,
  CheckCircle2,
  Check,
  Download,
  Loader2,
  Scissors,
  FileText,
  AlignLeft,
  Repeat,
  Shuffle,
  ChevronDown,
  Play,
  Flag
} from 'lucide-react';
import { Player } from '../features/video-player/index.js';
import { fetchYouTubeVideoById } from '../services/youtubeApi.js';
import { CommentsSection } from '../features/comments/index.js';
import { SaveToPlaylistModal } from '../features/playlists/index.js';
import { WatchPageSkeleton } from '../components/common/Skeleton/index.js';
import { ShareModal } from '../components/common/ShareModal/ShareModal.jsx';
import { ClipModal } from '../components/common/ClipModal/ClipModal.jsx';
import { TranscriptPanel, getVideoTranscript } from '../features/transcript/index.js';
import NotificationBellMenu from '../components/common/NotificationBell/NotificationBellMenu.jsx';
import ReportModal from '../components/common/ReportModal/ReportModal.jsx';
import { mockVideos } from '../services/mockData.js';
import {
  isDownloaded,
  downloadOfflineVideo,
  deleteDownloadedVideo,
  getOfflineBlobUrl
} from '../services/videoStorage.js';
import { formatDuration, formatTimeAgo } from '../utils/formatTime.js';
import { formatViews, formatSubscribers } from '../utils/formatNumber.js';
import { parseDescriptionChapters, parseTimeToSeconds } from '../utils/chapterParser.js';
import { useApp } from '../store/AppContext.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import './WatchPage.css';

/**
 * Parses both #hashtags and MM:SS / HH:MM:SS timestamps into interactive elements
 */
function renderDescriptionContent(text, onSeek) {
  if (!text) return '';
  const regex = /(#[a-zA-Z0-9_\u0080-\uFFFF]+|\b\d{1,2}:\d{2}(?::\d{2})?\b)/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (part.startsWith('#') && part.length > 1) {
      const tag = part.slice(1);
      return (
        <Link
          key={index}
          to={`/hashtag/${encodeURIComponent(tag.toLowerCase())}`}
          className="watch-description-hashtag"
          onClick={(e) => e.stopPropagation()}
        >
          {part}
        </Link>
      );
    }
    if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(part)) {
      const seconds = parseTimeToSeconds(part);
      return (
        <button
          key={index}
          type="button"
          className="watch-description-timestamp"
          onClick={(e) => {
            e.stopPropagation();
            onSeek(seconds);
          }}
          title={`Seek to ${part}`}
        >
          {part}
        </button>
      );
    }
    return part;
  });
}

function WatchPage() {
  const { videoId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    openMiniplayer,
    toggleSaveVideo,
    savedVideos = [],
    toggleLikeVideo,
    likedVideos = [],
    subscribedChannels = [],
    toggleSubscribe,
    watchHistory = [],
    updateWatchHistory,
    showToast,
    playlists = [],
    sessionQueue = [],
    userVideos = [],
    mockVideos: appMockVideos = mockVideos
  } = useApp();

  const allVideos = [...appMockVideos, ...userVideos];
  const baseId = videoId ? videoId.split('_inf_')[0] : videoId;
  const currentVideo = allVideos.find((v) => v.id === videoId || v.id === baseId);

  const [isPageLoading, setIsPageLoading] = useState(true);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isTheater, setIsTheater] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);

  // Tier 1 Modals & Panels State
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isClipModalOpen, setIsClipModalOpen] = useState(false);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [liveCurrentTime, setLiveCurrentTime] = useState(0);
  const [liveDuration, setLiveDuration] = useState(0);
  const [seekTargetTime, setSeekTargetTime] = useState(null);

  const handleSeek = (time) => {
    setSeekTargetTime((prev) => (prev === time ? time + 0.0001 : time));
  };

  // Offline Download State
  const [isDownloadedState, setIsDownloadedState] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [offlinePlaybackUrl, setOfflinePlaybackUrl] = useState(null);

  // Playlist Queue State
  const listId = searchParams.get('list');
  const indexParam = searchParams.get('index') !== null ? Number(searchParams.get('index')) : null;
  const [isQueueLooping, setIsQueueLooping] = useState(false);
  const [isQueueShuffled, setIsQueueShuffled] = useState(false);
  const [isQueueCollapsed, setIsQueueCollapsed] = useState(false);

  // Parse query parameters (?t=123 or ?clip=true&start=10&end=40&title=...)
  const timestampParam = searchParams.get('t') ? Number(searchParams.get('t')) : null;
  const isClipMode = searchParams.get('clip') === 'true';
  const clipStart = searchParams.get('start') ? Number(searchParams.get('start')) : 0;
  const clipEnd = searchParams.get('end') ? Number(searchParams.get('end')) : 30;
  const clipTitle = searchParams.get('title') || 'Shared Clip';

  const clipRange = useMemo(() => {
    if (isClipMode) {
      return { isClip: true, start: clipStart, end: clipEnd, title: clipTitle };
    }
    return null;
  }, [isClipMode, clipStart, clipEnd, clipTitle]);

  // Initial Shimmer Transition
  useEffect(() => {
    setIsPageLoading(true);
    const timer = setTimeout(() => {
      setIsPageLoading(false);
    }, 380);
    return () => clearTimeout(timer);
  }, [videoId]);

  // Check Offline Download Status
  useEffect(() => {
    let active = true;
    if (currentVideo) {
      isDownloaded(currentVideo.id).then((downloaded) => {
        if (!active) return;
        setIsDownloadedState(downloaded);
        if (downloaded) {
          getOfflineBlobUrl(currentVideo.id).then((url) => {
            if (active && url) setOfflinePlaybackUrl(url);
          });
        } else {
          setOfflinePlaybackUrl(null);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [currentVideo]);

  // Resolve Active Playlist
  const activePlaylistData = useMemo(() => {
    if (!listId) return null;

    if (listId === 'WL' || listId === 'watch-later') {
      return {
        id: listId,
        name: 'Watch Later',
        videos: savedVideos,
        channelName: 'You',
      };
    }
    if (listId === 'LL' || listId === 'liked') {
      return {
        id: listId,
        name: 'Liked Videos',
        videos: likedVideos,
        channelName: 'You',
      };
    }
    if (listId === 'queue') {
      return {
        id: 'queue',
        name: 'Queue',
        videos: sessionQueue,
        channelName: 'Session',
      };
    }

    const custom = playlists.find((p) => p.id === listId);
    if (custom) {
      return {
        id: custom.id,
        name: custom.name,
        videos: custom.videos || [],
        channelName: 'Custom Playlist',
      };
    }
    return null;
  }, [listId, playlists, savedVideos, likedVideos, sessionQueue]);

  const [shuffledVideos, setShuffledVideos] = useState([]);

  useEffect(() => {
    if (!activePlaylistData) {
      setShuffledVideos([]);
      return;
    }
    if (isQueueShuffled) {
      const arr = [...activePlaylistData.videos];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      setShuffledVideos(arr);
    } else {
      setShuffledVideos(activePlaylistData.videos);
    }
  }, [activePlaylistData, isQueueShuffled]);

  const playlistVideos = isQueueShuffled ? shuffledVideos : (activePlaylistData?.videos || []);

  const currentPlaylistIndex = useMemo(() => {
    if (!activePlaylistData || playlistVideos.length === 0) return -1;
    if (indexParam !== null && indexParam >= 0 && indexParam < playlistVideos.length) {
      return indexParam;
    }
    return playlistVideos.findIndex((v) => v.id === currentVideo?.id);
  }, [activePlaylistData, playlistVideos, indexParam, currentVideo]);

  // Automatic Chapter Generation from Description
  const chapters = useMemo(() => {
    if (!currentVideo) return [];
    return parseDescriptionChapters(currentVideo.description, currentVideo.duration || liveDuration);
  }, [currentVideo, liveDuration]);

  const relatedVideos = useMemo(
    () => (currentVideo ? allVideos.filter((v) => v.id !== currentVideo.id) : []),
    [allVideos, currentVideo]
  );

  // Next video in playlist or related (must be before early returns to obey Rules of Hooks)
  const nextVideo = useMemo(() => {
    if (activePlaylistData && playlistVideos.length > 0 && currentPlaylistIndex >= 0) {
      if (currentPlaylistIndex < playlistVideos.length - 1) {
        return playlistVideos[currentPlaylistIndex + 1];
      }
      if (isQueueLooping) {
        return playlistVideos[0];
      }
    }
    return relatedVideos[0] || null;
  }, [activePlaylistData, playlistVideos, currentPlaylistIndex, isQueueLooping, relatedVideos]);

  if (!currentVideo && !isPageLoading) {
    return <NotFoundPage message="This video isn't available or may have been removed." />;
  }

  if (isPageLoading) {
    return <WatchPageSkeleton />;
  }

  // Compute start time (priority: timestampParam > clipStart > watchHistory)
  const historyEntry = watchHistory.find((h) => h.id === currentVideo.id);
  const initialTime =
    timestampParam !== null && timestampParam >= 0
      ? timestampParam
      : isClipMode
      ? clipStart
      : historyEntry?.currentTime || 0;

  const isSubscribed = subscribedChannels.includes(currentVideo.channel.name);
  const isLiked = likedVideos.some((v) => v.id === currentVideo.id);
  const isInCustomPlaylist = playlists.some((p) => p.videos?.some((v) => v.id === currentVideo.id));
  const isSaved = savedVideos.some((v) => v.id === currentVideo.id) || isInCustomPlaylist;

  const transcript = getVideoTranscript(currentVideo);

  const handlePlayNext = () => {
    if (!nextVideo) return;
    if (activePlaylistData && playlistVideos.length > 0) {
      if (currentPlaylistIndex < playlistVideos.length - 1) {
        const nextIdx = currentPlaylistIndex + 1;
        navigate(`/watch/${nextVideo.id}?list=${activePlaylistData.id}&index=${nextIdx}`);
        return;
      }
      if (isQueueLooping) {
        navigate(`/watch/${playlistVideos[0].id}?list=${activePlaylistData.id}&index=0`);
        return;
      }
      navigate(`/watch/${nextVideo.id}`);
      return;
    }
    navigate(`/watch/${nextVideo.id}`);
  };

  const handleLike = () => {
    toggleLikeVideo(currentVideo);
    if (isDisliked) setIsDisliked(false);
  };

  const handleDislike = () => {
    setIsDisliked(!isDisliked);
    if (!isDisliked) {
      showToast('Disliked video', 'info');
    }
  };

  const handleSave = () => {
    setIsSaveModalOpen(true);
  };

  const handleSubscribeToggle = () => {
    toggleSubscribe(currentVideo.channel.name);
  };

  const handleOpenShare = () => {
    setIsShareModalOpen(true);
  };

  const handleOpenClip = () => {
    setIsClipModalOpen(true);
  };

  const handleExitClip = () => {
    navigate(`/watch/${currentVideo.id}`);
  };

  const handleDownloadToggle = async () => {
    if (isDownloading) return;

    if (isDownloadedState) {
      if (window.confirm(`Remove "${currentVideo.title}" from your offline downloads?`)) {
        await deleteDownloadedVideo(currentVideo.id);
        setIsDownloadedState(false);
        setOfflinePlaybackUrl(null);
        showToast('Video removed from offline downloads', 'info');
      }
      return;
    }

    try {
      setIsDownloading(true);
      setDownloadProgress(0);
      showToast('Downloading video for offline playback...', 'info');

      await downloadOfflineVideo(currentVideo, (percent) => {
        setDownloadProgress(percent);
      });

      setIsDownloadedState(true);
      setIsDownloading(false);
      showToast('Video downloaded! Available offline in Downloads.', 'success');
      const offlineUrl = await getOfflineBlobUrl(currentVideo.id);
      if (offlineUrl) setOfflinePlaybackUrl(offlineUrl);
    } catch {
      setIsDownloading(false);
      showToast('Download failed. Please check connection and try again.', 'error');
    }
  };

  const likeCount = currentVideo.likes + (isLiked ? 1 : 0);
  const subscriberCount = currentVideo.channel.subscribers + (isSubscribed ? 1 : 0);

  return (
    <div className={`watch-page animate-fadeIn ${isTheater ? 'watch-page--theater' : ''}`}>
      {/* Main Watch Column */}
      <div className="watch-main">
        {currentVideo.isYouTube && currentVideo.youtubeId ? (
          <div
            className="player-wrapper"
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 9',
              backgroundColor: '#000',
              borderRadius: '12px',
              overflow: 'hidden',
            }}
          >
            <iframe
              src={`https://www.youtube.com/embed/${currentVideo.youtubeId}?autoplay=1&rel=0`}
              title={currentVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              style={{ width: '100%', height: '100%', border: 'none' }}
            />
          </div>
        ) : (
          /* Custom Video Player with Ambient, Theater, Clip looping, Chapters & Seek support */
          <Player
          key={`${currentVideo.id}_${isClipMode ? 'clip' : 'full'}`}
          src={offlinePlaybackUrl || currentVideo.videoUrl}
          poster={currentVideo.thumbnail}
          title={currentVideo.title}
          autoPlay={true}
          isTheater={isTheater}
          onToggleTheater={() => setIsTheater(!isTheater)}
          onOpenMiniplayer={() => openMiniplayer(currentVideo)}
          initialTime={initialTime}
          onTimeProgress={(currentTime, duration) =>
            updateWatchHistory(currentVideo, currentTime, duration)
          }
          onTimeUpdate={(cur, dur) => {
            setLiveCurrentTime(cur);
            setLiveDuration(dur);
          }}
          seekToTime={seekTargetTime}
          clipRange={clipRange}
          onExitClip={handleExitClip}
          nextVideo={nextVideo}
          onPlayNext={handlePlayNext}
          channel={currentVideo.channel}
          chapters={chapters}
        />
        )}

        {/* Video Title */}
        <h1 className="watch-title">{currentVideo.title}</h1>

        {/* Channel & Actions Row */}
        <div className="watch-action-bar">
          <div className="watch-channel-info">
            <Link to={`/channel/${currentVideo.channel.id}`} className="watch-channel-link">
              <img
                src={currentVideo.channel.avatar}
                alt={currentVideo.channel.name}
                className="watch-channel-avatar"
              />
              <div className="watch-channel-text">
                <div className="watch-channel-name">
                  <span>{currentVideo.channel.name}</span>
                  {currentVideo.channel.verified && (
                    <CheckCircle2 size={15} className="watch-verified" />
                  )}
                </div>
                <span className="watch-subscriber-count">
                  {formatSubscribers(subscriberCount)}
                </span>
              </div>
            </Link>

            <button
              className={`watch-subscribe-btn ${isSubscribed ? 'watch-subscribe-btn--active' : ''}`}
              onClick={handleSubscribeToggle}
            >
              {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </button>

            {isSubscribed && (
              <NotificationBellMenu channelName={currentVideo.channel.name} />
            )}
          </div>

          <div className="watch-actions">
            {/* Like & Dislike Group */}
            <div className="watch-button-group">
              <button
                className={`watch-action-btn ${isLiked ? 'watch-action-btn--active' : ''}`}
                onClick={handleLike}
                title="I like this"
              >
                <ThumbsUp size={18} fill={isLiked ? 'currentColor' : 'none'} />
                <span>{likeCount.toLocaleString()}</span>
              </button>
              <div className="watch-button-group__divider" />
              <button
                className={`watch-action-btn ${isDisliked ? 'watch-action-btn--active' : ''}`}
                onClick={handleDislike}
                title="I dislike this"
              >
                <ThumbsDown size={18} fill={isDisliked ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Share with Timestamp Modal Trigger */}
            <button className="watch-action-btn" onClick={handleOpenShare} title="Share video with timestamp">
              <Share2 size={18} />
              <span>Share</span>
            </button>

            {/* Video Clips Creator Trigger */}
            <button className="watch-action-btn" onClick={handleOpenClip} title="Create a 5-60s clip snippet">
              <Scissors size={18} />
              <span>Clip</span>
            </button>

            {/* Transcript Toggle in Action Bar */}
            <button
              className={`watch-action-btn ${isTranscriptOpen ? 'watch-action-btn--active' : ''}`}
              onClick={() => setIsTranscriptOpen(!isTranscriptOpen)}
              title="Show interactive dialogue transcript"
            >
              <AlignLeft size={18} />
              <span>Transcript</span>
            </button>

            {/* Save to Watch Later / Playlists */}
            <button
              className={`watch-action-btn ${isSaved ? 'watch-action-btn--active' : ''}`}
              onClick={handleSave}
              title={isSaved ? 'Saved to Watch Later' : 'Save to Watch Later'}
            >
              <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            {/* Offline Video Download Button */}
            <button
              className={`watch-action-btn ${isDownloadedState ? 'watch-action-btn--active' : ''}`}
              onClick={handleDownloadToggle}
              disabled={isDownloading}
              title={isDownloadedState ? 'Downloaded offline' : 'Download video for offline'}
            >
              {isDownloading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>{downloadProgress}%</span>
                </>
              ) : isDownloadedState ? (
                <>
                  <Check size={18} color="var(--color-primary)" />
                  <span>Downloaded</span>
                </>
              ) : (
                <>
                  <Download size={18} />
                  <span>Download</span>
                </>
              )}
            </button>

            {/* Report Video Button */}
            <button
              className="watch-action-btn"
              onClick={() => setIsReportModalOpen(true)}
              title="Report this video"
            >
              <Flag size={18} />
              <span>Report</span>
            </button>
          </div>
        </div>

        {/* Expandable Description Box */}
        <div
          className={`watch-description-box ${isDescriptionExpanded ? 'watch-description-box--expanded' : ''}`}
        >
          <div className="watch-description-meta">
            <span>{formatViews(currentVideo.views)}</span>
            <span>•</span>
            <span>{formatTimeAgo(currentVideo.createdAt)}</span>
            <Link
              to={`/hashtag/${encodeURIComponent((currentVideo.category || '').replace(/^#/, '').toLowerCase())}`}
              className="watch-category-tag"
              onClick={(e) => e.stopPropagation()}
            >
              #{currentVideo.category}
            </Link>
            {isDownloadedState && (
              <span className="watch-category-tag" style={{ color: 'var(--color-primary)' }}>
                ⚡ Offline Available
              </span>
            )}
            {chapters.length > 0 && (
              <span className="watch-category-tag" style={{ color: 'var(--color-text-secondary)', marginLeft: 'auto' }}>
                📑 {chapters.length} Chapters
              </span>
            )}
          </div>

          <p className="watch-description-text">
            {renderDescriptionContent(currentVideo.description, handleSeek)}
          </p>

          <button
            type="button"
            className="watch-description-toggle"
            aria-expanded={isDescriptionExpanded}
            onClick={() => setIsDescriptionExpanded((expanded) => !expanded)}
          >
            {isDescriptionExpanded ? 'Show less' : '...more'}
          </button>

          {/* Transcript Quick Pill in Description */}
          <div>
            <button
              type="button"
              className={`watch-transcript-pill ${isTranscriptOpen ? 'watch-transcript-pill--active' : ''}`}
              onClick={() => setIsTranscriptOpen(!isTranscriptOpen)}
            >
              <FileText size={14} />
              <span>{isTranscriptOpen ? 'Hide transcript' : 'Show interactive transcript'}</span>
            </button>
          </div>
        </div>

        {/* Interactive Video Transcript Reader Panel */}
        {isTranscriptOpen && (
          <TranscriptPanel
            transcript={transcript}
            currentTime={liveCurrentTime}
            onSeek={handleSeek}
            onClose={() => setIsTranscriptOpen(false)}
          />
        )}

        {/* Comments Section with Pinned Comment & Threaded Replies */}
        <CommentsSection
          key={currentVideo.id}
          videoId={currentVideo.id}
          channelName={currentVideo.channel?.name}
          channelAvatar={currentVideo.channel?.avatar}
        />
      </div>

      {/* Up Next / Playlist Sidebar Column */}
      <aside className="watch-sidebar">
        {/* Playlist Queue Box if viewing from playlist or queue */}
        {activePlaylistData && playlistVideos.length > 0 && (
          <div className="watch-playlist-panel animate-fadeIn">
            <div className="watch-playlist-panel__header">
              <div className="watch-playlist-panel__title-row">
                <div className="watch-playlist-panel__title-info">
                  <h3 className="watch-playlist-panel__title" title={activePlaylistData.name}>
                    {activePlaylistData.name}
                  </h3>
                  <span className="watch-playlist-panel__channel">
                    {activePlaylistData.channelName} • {currentPlaylistIndex >= 0 ? currentPlaylistIndex + 1 : 1} / {playlistVideos.length}
                  </span>
                </div>
                <div className="watch-playlist-panel__controls">
                  <button
                    type="button"
                    className={`watch-playlist-control-btn ${isQueueLooping ? 'watch-playlist-control-btn--active' : ''}`}
                    onClick={() => setIsQueueLooping(!isQueueLooping)}
                    title={isQueueLooping ? 'Loop: On' : 'Loop: Off'}
                  >
                    <Repeat size={15} />
                  </button>
                  <button
                    type="button"
                    className={`watch-playlist-control-btn ${isQueueShuffled ? 'watch-playlist-control-btn--active' : ''}`}
                    onClick={() => setIsQueueShuffled(!isQueueShuffled)}
                    title={isQueueShuffled ? 'Shuffle: On' : 'Shuffle: Off'}
                  >
                    <Shuffle size={15} />
                  </button>
                  <button
                    type="button"
                    className="watch-playlist-control-btn"
                    onClick={() => setIsQueueCollapsed(!isQueueCollapsed)}
                    title={isQueueCollapsed ? 'Expand playlist' : 'Collapse playlist'}
                  >
                    <ChevronDown
                      size={16}
                      style={{
                        transform: isQueueCollapsed ? 'rotate(-90deg)' : 'none',
                        transition: 'transform 0.2s',
                      }}
                    />
                  </button>
                </div>
              </div>
            </div>

            {!isQueueCollapsed && (
              <div className="watch-playlist-panel__items">
                {playlistVideos.map((pVideo, pIdx) => {
                  const isCurrent = pIdx === currentPlaylistIndex;
                  return (
                    <Link
                      key={`${pVideo.id}_${pIdx}`}
                      to={`/watch/${pVideo.id}?list=${activePlaylistData.id}&index=${pIdx}`}
                      className={`watch-playlist-item ${isCurrent ? 'watch-playlist-item--active' : ''}`}
                    >
                      <span className="watch-playlist-item__index">
                        {isCurrent ? <Play size={12} fill="currentColor" /> : pIdx + 1}
                      </span>
                      <div className="watch-playlist-item__thumb-wrap">
                        <img
                          src={pVideo.thumbnail}
                          alt={pVideo.title}
                          className="watch-playlist-item__thumb"
                        />
                        <span className="watch-playlist-item__duration">
                          {formatDuration(pVideo.duration || 180)}
                        </span>
                      </div>
                      <div className="watch-playlist-item__info">
                        <h4 className="watch-playlist-item__title text-truncate-2" title={pVideo.title}>
                          {pVideo.title}
                        </h4>
                        <span className="watch-playlist-item__author">
                          {pVideo.channel?.name || 'OnePlay Creator'}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <h3 className="watch-sidebar-title">
          {activePlaylistData ? 'Related Videos' : 'Up Next'}
        </h3>

        <div className="watch-sidebar-list">
          {relatedVideos.map((item) => (
            <Link key={item.id} to={`/watch/${item.id}`} className="sidebar-card">
              <div className="sidebar-card__thumbnail-wrapper">
                <img src={item.thumbnail} alt={item.title} className="sidebar-card__thumbnail" />
                <span className="sidebar-card__duration">{formatDuration(item.duration)}</span>
              </div>
              <div className="sidebar-card__info">
                <h4 className="sidebar-card__title text-truncate-2" title={item.title}>
                  {item.title}
                </h4>
                <div className="sidebar-card__channel">{item.channel.name}</div>
                <div className="sidebar-card__meta">
                  <span>{formatViews(item.views)}</span>
                  <span>•</span>
                  <span>{formatTimeAgo(item.createdAt)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </aside>

      {/* Save to Playlist Modal */}
      <SaveToPlaylistModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        video={currentVideo}
      />

      {/* Share with Timestamp Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        video={currentVideo}
        currentTime={liveCurrentTime}
      />

      {/* Video Clips Creator Modal */}
      <ClipModal
        isOpen={isClipModalOpen}
        onClose={() => setIsClipModalOpen(false)}
        video={currentVideo}
        currentTime={liveCurrentTime}
        duration={currentVideo.duration || liveDuration}
        onPreviewClip={(start) => {
          handleSeek(start);
        }}
        showToast={showToast}
      />

      {/* Report Video Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        targetType="video"
        targetTitle={currentVideo.title}
        targetId={currentVideo.id}
      />
    </div>
  );
}

export default WatchPage;
