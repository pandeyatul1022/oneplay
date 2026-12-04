import { useRef, useEffect, useState } from 'react';
import { Play, Pause, X, Maximize2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../../store/AppContext.jsx';
import { getVideoUrl } from '../../../services/videoStorage.js';
import './Miniplayer.css';

function Miniplayer() {
  const {
    miniplayerVideo,
    isMiniplayerOpen,
    isMiniplayerPlaying,
    closeMiniplayer,
    toggleMiniplayerPlay,
  } = useApp();

  const videoRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [resolvedSrc, setResolvedSrc] = useState('');

  const isWatchPage = location.pathname.startsWith('/watch/');

  // Resolve IndexedDB local video url if needed
  useEffect(() => {
    let active = true;
    let objectUrl = null;

    if (miniplayerVideo?.videoUrl?.startsWith('indexeddb://')) {
      const videoId = miniplayerVideo.videoUrl.slice('indexeddb://'.length);
      getVideoUrl(videoId).then((url) => {
        if (!active) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        objectUrl = url;
        setResolvedSrc(url || '');
      });
    } else {
      setResolvedSrc(miniplayerVideo?.videoUrl || '');
    }

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [miniplayerVideo?.videoUrl]);

  useEffect(() => {
    if (!videoRef.current) return;
    if (isMiniplayerPlaying) {
      videoRef.current.play().catch(() => {
        if (videoRef.current) {
          videoRef.current.muted = true;
          videoRef.current.play().catch(() => {});
        }
      });
    } else {
      videoRef.current.pause();
    }
  }, [isMiniplayerPlaying]);

  // Don't show miniplayer if watch page is open or no miniplayer video
  if (!isMiniplayerOpen || !miniplayerVideo || isWatchPage) {
    return null;
  }

  const handleExpand = () => {
    closeMiniplayer();
    navigate(`/watch/${miniplayerVideo.id}`);
  };

  return (
    <div className="miniplayer animate-fadeInUp">
      <button
        type="button"
        className="miniplayer__video-wrapper"
        onClick={handleExpand}
        aria-label={`Open ${miniplayerVideo.title}`}
      >
        <video
          ref={videoRef}
          src={resolvedSrc || miniplayerVideo.videoUrl}
          poster={miniplayerVideo.thumbnail}
          className="miniplayer__video"
          playsInline
          muted={false}
          autoPlay
        />
        <div className="miniplayer__expand-overlay">
          <Maximize2 size={18} />
        </div>
      </button>

      <div className="miniplayer__details">
        <h4 className="miniplayer__title text-truncate" title={miniplayerVideo.title}>
          {miniplayerVideo.title}
        </h4>
        <span className="miniplayer__channel">{miniplayerVideo.channel.name}</span>
      </div>

      <div className="miniplayer__controls">
        <button
          className="miniplayer__btn"
          onClick={toggleMiniplayerPlay}
          aria-label={isMiniplayerPlaying ? 'Pause' : 'Play'}
        >
          {isMiniplayerPlaying ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button className="miniplayer__btn" onClick={closeMiniplayer} aria-label="Close miniplayer">
          <X size={18} />
        </button>
      </div>
    </div>
  );
}

export default Miniplayer;
