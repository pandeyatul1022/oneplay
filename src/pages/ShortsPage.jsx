import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Share2,
  Volume2,
  VolumeX,
  ChevronUp,
  ChevronDown,
  Check,
  Music2,
  Heart,
  Plus,
  Compass
} from 'lucide-react';
import { CommentsSection } from '../features/comments/index.js';
import { UploadModal } from '../features/upload/index.js';
import { getVideoUrl } from '../services/videoStorage.js';
import { useApp } from '../store/AppContext.jsx';
import './ShortsPage.css';

const DEFAULT_SHORTS = [
  {
    id: 's1',
    title: 'How CSS Grid changed web layouts forever 🚀 #webdev #coding',
    videoUrl: 'https://vjs.zencdn.net/v/oceans.mp4',
    category: 'Coding',
    channel: {
      name: 'CodePulse',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    },
    likes: 124000,
    commentsCount: 382,
    song: 'Original Sound - CodePulse'
  },
  {
    id: 's2',
    title: 'Unreal Engine 5.5 photoreal lighting in 15 seconds 🤯 #gaming #tech',
    videoUrl: 'https://media.w3.org/2010/05/bunny/trailer.mp4',
    category: 'Gaming',
    channel: {
      name: 'VFX Prodigy',
      avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=100&auto=format&fit=crop&q=80',
    },
    likes: 295000,
    commentsCount: 940,
    song: 'Cyberpunk Synthwave Mix'
  },
  {
    id: 's3',
    title: 'Crazy deep space telescope capture of the Pillars of Creation 🌌',
    videoUrl: 'https://media.w3.org/2010/05/sintel/trailer_hd.mp4',
    category: 'Space',
    channel: {
      name: 'CosmosDaily',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    },
    likes: 540000,
    commentsCount: 1420,
    song: 'Interstellar Theme Ambient'
  },
  {
    id: 's4',
    title: 'React 19 Server Actions explained in 45 seconds ⚡ #react #javascript',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    category: 'Coding',
    channel: {
      name: 'ReactMaster',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    },
    likes: 89000,
    commentsCount: 412,
    song: 'Coding Cyber Wave - DevAudio'
  },
  {
    id: 's5',
    title: 'Next-gen ray tracing physics benchmark 2026 🎮 #gaming #rtx',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    category: 'Gaming',
    channel: {
      name: 'Apex Gaming',
      avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=100&auto=format&fit=crop&q=80',
    },
    likes: 412000,
    commentsCount: 885,
    song: 'Phonk High Octane Beat'
  },
  {
    id: 's6',
    title: 'What happens when two supermassive black holes collide? 🪐',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    category: 'Space',
    channel: {
      name: 'AstroPhysics Lab',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    },
    likes: 670000,
    commentsCount: 2130,
    song: 'Cosmic Drone - Deep Space'
  },
  {
    id: 's7',
    title: 'Late night lofi chill session in Shibuya Tokyo 🎧 #lofi #beats',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    category: 'Music',
    channel: {
      name: 'Tokyo LoFi Nights',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    },
    likes: 345000,
    commentsCount: 1090,
    song: 'Midnight Rain Lofi - ChilledCow'
  },
  {
    id: 's8',
    title: 'Autonomous humanoid robots walking through city streets 🤖 #ai #tech',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    category: 'Tech',
    channel: {
      name: 'Future Tech Horizons',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    },
    likes: 512000,
    commentsCount: 1670,
    song: 'Cybernetic Pulse - AI Sound'
  }
];

const SHORTS_CATEGORIES = ['All', 'Coding', 'Gaming', 'Space', 'Music', 'Tech'];

function ShortsPage() {
  const {
    subscribedChannels = [],
    toggleSubscribe: globalToggleSubscribe,
    showToast,
    userVideos = []
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [likedMap, setLikedMap] = useState({});
  const [dislikedMap, setDislikedMap] = useState({});
  const [showCommentsDrawer, setShowCommentsDrawer] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isHeartBouncing, setIsHeartBouncing] = useState(false);
  const [bigHeart, setBigHeart] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [userShorts, setUserShorts] = useState([]);
  const [resolvedVideoUrl, setResolvedVideoUrl] = useState(null);

  const videoRef = useRef(null);
  const clickTimeoutRef = useRef(null);
  const wheelCooldownRef = useRef(false);
  const touchStartYRef = useRef(null);

  // Load user shorts from localStorage & userVideos
  useEffect(() => {
    try {
      const cached = JSON.parse(localStorage.getItem('oneplay_user_shorts') || '[]');
      const uploadedFromContext = userVideos
        .filter((v) => v.isShort)
        .map((v) => ({
          id: v.id,
          title: v.title,
          videoUrl: v.videoUrl,
          category: v.category || 'Tech',
          channel: v.channel,
          likes: v.likes || 0,
          commentsCount: 0,
          song: v.song || `Original Sound - ${v.channel?.name || 'Creator'}`,
          isUserUploaded: true,
        }));

      const merged = [...cached];
      uploadedFromContext.forEach((u) => {
        if (!merged.some((m) => m.id === u.id)) {
          merged.unshift(u);
        }
      });
      setUserShorts(merged);
    } catch {
      setUserShorts([]);
    }
  }, [userVideos]);

  // Combined and filtered shorts list
  const allShorts = useMemo(() => {
    const list = [...userShorts, ...DEFAULT_SHORTS];
    if (selectedCategory === 'All') return list;
    return list.filter((s) => (s.category || '').toLowerCase() === selectedCategory.toLowerCase());
  }, [userShorts, selectedCategory]);

  const currentShort = allShorts[currentIndex] || DEFAULT_SHORTS[0];

  // Resolve indexeddb:// URLs for local uploaded shorts
  useEffect(() => {
    let active = true;
    if (currentShort && currentShort.videoUrl && currentShort.videoUrl.startsWith('indexeddb://')) {
      getVideoUrl(currentShort.id).then((blobUrl) => {
        if (active && blobUrl) {
          setResolvedVideoUrl(blobUrl);
        }
      });
    } else if (currentShort) {
      setResolvedVideoUrl(currentShort.videoUrl);
    }
    return () => {
      active = false;
    };
  }, [currentShort]);

  // Reset index if category changes
  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setCurrentIndex(0);
  };

  // Keyboard Navigation: ArrowUp / ArrowDown / PageUp / PageDown
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea') return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        if (currentIndex < allShorts.length - 1) {
          setCurrentIndex((prev) => prev + 1);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        if (currentIndex > 0) {
          setCurrentIndex((prev) => prev - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, allShorts.length]);

  // Smooth Mouse Wheel Swipe Navigation
  const handleWheel = (e) => {
    if (showCommentsDrawer) return; // Allow scrolling inside comments drawer
    if (wheelCooldownRef.current) return;
    if (Math.abs(e.deltaY) < 25) return;

    if (e.deltaY > 0) {
      if (currentIndex < allShorts.length - 1) {
        wheelCooldownRef.current = true;
        setCurrentIndex((prev) => prev + 1);
        setTimeout(() => {
          wheelCooldownRef.current = false;
        }, 450);
      }
    } else if (e.deltaY < 0) {
      if (currentIndex > 0) {
        wheelCooldownRef.current = true;
        setCurrentIndex((prev) => prev - 1);
        setTimeout(() => {
          wheelCooldownRef.current = false;
        }, 450);
      }
    }
  };

  // Touch Swipe for Mobile
  const handleTouchStart = (e) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (!touchStartYRef.current) return;
    const deltaY = touchStartYRef.current - e.changedTouches[0].clientY;
    touchStartYRef.current = null;

    if (Math.abs(deltaY) > 50) {
      if (deltaY > 0 && currentIndex < allShorts.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else if (deltaY < 0 && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
      }
    }
  };

  // Video autoplay on index change
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          if (videoRef.current) {
            videoRef.current.muted = true;
            setIsMuted(true);
            videoRef.current.play().catch(() => {});
          }
        });
      }
    }
  }, [currentIndex, resolvedVideoUrl]);

  const handleNext = () => {
    if (currentIndex < allShorts.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const toggleLike = (id) => {
    const nextLiked = !likedMap[id];
    setLikedMap((prev) => ({ ...prev, [id]: nextLiked }));
    if (nextLiked) {
      setIsHeartBouncing(true);
      setTimeout(() => setIsHeartBouncing(false), 500);
    }
    if (dislikedMap[id]) {
      setDislikedMap((prev) => ({ ...prev, [id]: false }));
    }
  };

  const toggleDislike = (id) => {
    setDislikedMap((prev) => ({ ...prev, [id]: !prev[id] }));
    if (likedMap[id]) {
      setLikedMap((prev) => ({ ...prev, [id]: false }));
    }
  };

  const toggleSubscribe = (name) => {
    globalToggleSubscribe(name);
    const currentlySubscribed = subscribedChannels.includes(name);
    showToast(
      currentlySubscribed ? `Unsubscribed from ${name}` : `Subscribed to ${name}`,
      'info'
    );
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    showToast('Short link copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  // Double-tap to like with heart burst
  const handleVideoClick = () => {
    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
      clickTimeoutRef.current = null;
      if (!likedMap[currentShort.id]) {
        toggleLike(currentShort.id);
      }
      setBigHeart({ id: Date.now() });
      setTimeout(() => setBigHeart(null), 900);
    } else {
      clickTimeoutRef.current = setTimeout(() => {
        clickTimeoutRef.current = null;
        if (videoRef.current) {
          if (videoRef.current.paused) videoRef.current.play();
          else videoRef.current.pause();
        }
      }, 260);
    }
  };

  const isLiked = !!likedMap[currentShort.id];
  const isDisliked = !!dislikedMap[currentShort.id];
  const isSubscribed = subscribedChannels.includes(currentShort.channel.name);

  return (
    <div
      className="shorts-page animate-fadeIn"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Category Pills Header & Upload Short Button */}
      <div className="shorts-top-bar">
        <div className="shorts-categories">
          {SHORTS_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`shorts-category-pill ${selectedCategory === cat ? 'shorts-category-pill--active' : ''}`}
              onClick={() => handleSelectCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="shorts-create-btn"
          onClick={() => setIsUploadOpen(true)}
          title="Upload / Create a Short"
        >
          <Plus size={16} />
          <span>Upload Short</span>
        </button>
      </div>

      {/* Up/Down Floating Nav Buttons */}
      <div className="shorts-nav-arrows">
        <button
          className="shorts-arrow-btn"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          aria-label="Previous Short"
        >
          <ChevronUp size={24} />
        </button>
        <span className="shorts-index-counter">
          {currentIndex + 1} / {allShorts.length}
        </span>
        <button
          className="shorts-arrow-btn"
          onClick={handleNext}
          disabled={currentIndex === allShorts.length - 1}
          aria-label="Next Short"
        >
          <ChevronDown size={24} />
        </button>
      </div>

      {/* Vertical Short Container */}
      <div className="short-card">
        <div className="short-card__video-container">
          <video
            ref={videoRef}
            src={resolvedVideoUrl || currentShort.videoUrl}
            className="short-card__video"
            loop
            autoPlay
            playsInline
            muted={isMuted}
            onClick={handleVideoClick}
          />

          {/* Double-Tap Heart Burst Animation */}
          {bigHeart && (
            <div key={bigHeart.id} className="short-heart-burst">
              <Heart size={96} fill="#ff334b" color="#ffffff" strokeWidth={1.5} />
            </div>
          )}

          {/* Sound Toggle */}
          <button
            className="short-sound-btn"
            onClick={() => setIsMuted(!isMuted)}
            aria-label="Toggle sound"
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>

          {/* Category Chip Overlay on Video */}
          {currentShort.category && (
            <div className="short-category-tag">
              <Compass size={12} />
              <span>{currentShort.category}</span>
            </div>
          )}

          {/* Bottom Info Overlay */}
          <div className="short-bottom-info">
            <div className="short-channel-row">
              <img
                src={currentShort.channel.avatar}
                alt={currentShort.channel.name}
                className="short-avatar"
              />
              <span className="short-channel-name">{currentShort.channel.name}</span>
              <button
                className={`short-subscribe-btn ${isSubscribed ? 'short-subscribe-btn--active' : ''}`}
                onClick={() => toggleSubscribe(currentShort.channel.name)}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </div>

            <p className="short-title">{currentShort.title}</p>

            <div className="short-song-tag">
              <Music2 size={13} />
              <span className="text-truncate">{currentShort.song}</span>
            </div>
          </div>
        </div>

        {/* Right Action Icons Column */}
        <div className="short-actions-column">
          <button
            className={`short-action-item ${isLiked ? 'short-action-item--active' : ''}`}
            onClick={() => toggleLike(currentShort.id)}
            aria-label="Like short"
          >
            <div className={`short-action-icon-circle ${isHeartBouncing ? 'short-action-icon-circle--bouncing' : ''}`}>
              <ThumbsUp size={22} fill={isLiked ? 'currentColor' : 'none'} />
            </div>
            <span>{currentShort.likes + (isLiked ? 1 : 0)}</span>
          </button>

          <button
            className={`short-action-item ${isDisliked ? 'short-action-item--active' : ''}`}
            onClick={() => toggleDislike(currentShort.id)}
            aria-label="Dislike short"
          >
            <div className="short-action-icon-circle">
              <ThumbsDown size={22} fill={isDisliked ? 'currentColor' : 'none'} />
            </div>
            <span>Dislike</span>
          </button>

          <button
            className="short-action-item"
            onClick={() => setShowCommentsDrawer(!showCommentsDrawer)}
            aria-label="Comments"
          >
            <div className="short-action-icon-circle">
              <MessageSquare size={22} />
            </div>
            <span>{currentShort.commentsCount}</span>
          </button>

          <button className="short-action-item" onClick={handleShare} aria-label="Share short">
            <div className="short-action-icon-circle">
              {copied ? <Check size={22} color="var(--color-success)" /> : <Share2 size={22} />}
            </div>
            <span>{copied ? 'Copied' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* Side Comments Drawer */}
      {showCommentsDrawer && (
        <div className="shorts-comments-drawer animate-fadeInUp">
          <div className="shorts-comments-drawer__header">
            <h3>Comments ({currentShort.commentsCount})</h3>
            <button
              className="shorts-comments-drawer__close"
              onClick={() => setShowCommentsDrawer(false)}
            >
              ✕
            </button>
          </div>
          <div className="shorts-comments-drawer__body">
            <CommentsSection videoId={currentShort.id} />
          </div>
        </div>
      )}

      {/* Upload Modal (Opens directly for shorts) */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={() => {
          showToast('Short uploaded! Now available in your feed.', 'success');
          setIsUploadOpen(false);
        }}
      />
    </div>
  );
}

export default ShortsPage;
