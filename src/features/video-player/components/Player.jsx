import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  Settings,
  Tv,
  PictureInPicture,
  PictureInPicture2,
  Sparkles,
  ArrowRight,
  X,
  Sliders,
  Gauge,
  Subtitles,
  Repeat,
  Moon,
  BarChart2,
  MessageSquare,
  ChevronRight,
  ChevronLeft,
  Check
} from 'lucide-react';
import { formatDuration } from '../../../utils/formatTime.js';
import { formatSubscribers } from '../../../utils/formatNumber.js';
import { getVideoUrl } from '../../../services/videoStorage.js';
import { usePlayerShortcuts } from '../hooks/usePlayerShortcuts.js';
import './Player.css';

function Player({
  src,
  poster,
  autoPlay = true,
  title,
  isTheater = false,
  onToggleTheater,
  onOpenMiniplayer,
  initialTime = 0,
  onTimeProgress,
  onTimeUpdate,
  seekToTime = null,
  clipRange = null,
  onExitClip,
  nextVideo,
  onPlayNext,
  channel = null,
  chapters = [],
}) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const hlsRef = useRef(null);
  const onTimeProgressRef = useRef(onTimeProgress);
  const onTimeUpdateRef = useRef(onTimeUpdate);
  const onPlayNextRef = useRef(onPlayNext);
  onTimeProgressRef.current = onTimeProgress;
  onTimeUpdateRef.current = onTimeUpdate;
  onPlayNextRef.current = onPlayNext;

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPiPActive, setIsPiPActive] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [quality, setQuality] = useState('Auto');
  const [availableQualities, setAvailableQualities] = useState(['Auto', '1080p HD', '720p', '480p', '360p']);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsView, setSettingsView] = useState('main'); // 'main' | 'speed' | 'quality' | 'subtitles' | 'sleeptimer'
  const [isAmbient, setIsAmbient] = useState(true);
  const [annotations, setAnnotations] = useState(true);
  const [isLooping, setIsLooping] = useState(false);
  const isLoopingRef = useRef(false);
  const [statsForNerds, setStatsForNerds] = useState(false);
  const [subtitleLanguage, setSubtitleLanguage] = useState('Off');
  const [sleepTimer, setSleepTimer] = useState('Off');
  const sleepTimerTimeoutRef = useRef(null);
  const sleepTimerRef = useRef('Off');
  const [hasStarted, setHasStarted] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState(src);

  // Scrubber hover timestamp
  const [hoverTime, setHoverTime] = useState(null);
  const [hoverPosition, setHoverPosition] = useState(0);

  useEffect(() => {
    let active = true;
    let objectUrl = null;

    if (src?.startsWith('indexeddb://')) {
      const videoId = src.slice('indexeddb://'.length);
      setResolvedSrc('');
      getVideoUrl(videoId).then((url) => {
        if (!active) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        objectUrl = url;
        setResolvedSrc(url || '');
      });
    } else {
      setResolvedSrc(src || '');
    }

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  // YouTube Center Animated Action Ripple ('play' | 'pause')
  const [actionIcon, setActionIcon] = useState(null);
  const [actionKey, setActionKey] = useState(0);
  const actionTimeoutRef = useRef(null);

  // YouTube Double-Click Seek Ripple ('left' | 'right')
  const [seekRipple, setSeekRipple] = useState(null);
  const seekRippleTimeoutRef = useRef(null);
  const clickTimeoutRef = useRef(null);

  // Shortcut feedback indicator pill (for ±10s, ±5s, speed, mute)
  const [feedbackPill, setFeedbackPill] = useState(null);
  const feedbackTimeoutRef = useRef(null);

  // Autoplay countdown state
  const [showAutoplayCountdown, setShowAutoplayCountdown] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(5);
  const countdownIntervalRef = useRef(null);

  // End-Screen Cards state
  const [isEndCardsDismissed, setIsEndCardsDismissed] = useState(false);
  const [isEndCardSubscribed, setIsEndCardSubscribed] = useState(false);

  useEffect(() => {
    setIsEndCardsDismissed(false);
  }, [src]);

  const controlsTimeoutRef = useRef(null);
  const settingsWrapperRef = useRef(null);
  const lastProgressSaveRef = useRef(0);
  const initialSeekDoneRef = useRef(false);

  const getBufferHealth = () => {
    const video = videoRef.current;
    if (!video || video.buffered.length === 0) return 0;
    const current = video.currentTime;
    for (let i = 0; i < video.buffered.length; i += 1) {
      if (video.buffered.start(i) <= current && video.buffered.end(i) >= current) {
        return Math.max(0, video.buffered.end(i) - current);
      }
    }
    return 0;
  };

  const getConnectionKbps = () => {
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    return connection?.downlink ? Math.round(connection.downlink * 1000) : null;
  };

  useEffect(() => {
    return () => {
      if (sleepTimerTimeoutRef.current) clearTimeout(sleepTimerTimeoutRef.current);
    };
  }, []);

  const triggerActionRipple = useCallback((type) => {
    if (actionTimeoutRef.current) clearTimeout(actionTimeoutRef.current);
    setActionIcon(type);
    setActionKey((prev) => prev + 1);
    actionTimeoutRef.current = setTimeout(() => {
      setActionIcon(null);
    }, 550);
  }, []);

  const triggerFeedback = useCallback((text) => {
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    setFeedbackPill(text);
    feedbackTimeoutRef.current = setTimeout(() => {
      setFeedbackPill(null);
    }, 800);
  }, []);

  // External imperative seek trigger (e.g. from Transcript or Clip preview)
  const prevSeekRef = useRef(null);
  useEffect(() => {
    if (seekToTime !== null && seekToTime !== undefined && seekToTime !== prevSeekRef.current && videoRef.current) {
      prevSeekRef.current = seekToTime;
      videoRef.current.currentTime = seekToTime;
      setCurrentTime(seekToTime);
      triggerFeedback(`Jumped to ${formatDuration(seekToTime)}`);
      if (videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    }
  }, [seekToTime, triggerFeedback]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (settingsWrapperRef.current && !settingsWrapperRef.current.contains(e.target)) {
        setShowSettings(false);
        setSettingsView('main');
      }
    };
    if (showSettings) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSettings]);

  const handleSelectSleepTimer = (option) => {
    if (sleepTimerTimeoutRef.current) {
      clearTimeout(sleepTimerTimeoutRef.current);
      sleepTimerTimeoutRef.current = null;
    }
    setSleepTimer(option);
    sleepTimerRef.current = option;
    if (option === 'Off') {
      triggerFeedback('Sleep timer off');
      return;
    }
    if (option === 'End of video') {
      triggerFeedback('Sleep timer: End of video 🌙');
      return;
    }
    const minutes = parseInt(option, 10);
    if (!isNaN(minutes)) {
      triggerFeedback(`Sleep timer: ${minutes}m 🌙`);
      sleepTimerTimeoutRef.current = setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.pause();
          setIsPlaying(false);
          setSleepTimer('Off');
          triggerFeedback('Sleep timer: Playback paused 🌙');
        }
      }, minutes * 60 * 1000);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    initialSeekDoneRef.current = false;
    setShowAutoplayCountdown(false);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    const handleLoadedMetadata = () => {
      setDuration(video.duration);

      // Clip bounds or initial timestamp resume
      if (clipRange?.isClip && clipRange.start !== undefined) {
        video.currentTime = clipRange.start;
        setCurrentTime(clipRange.start);
        initialSeekDoneRef.current = true;
        triggerFeedback(`✂️ Clip: ${formatDuration(clipRange.start)} - ${formatDuration(clipRange.end)}`);
      } else if (initialTime > 0 && initialTime < video.duration && !initialSeekDoneRef.current) {
        video.currentTime = initialTime;
        setCurrentTime(initialTime);
        initialSeekDoneRef.current = true;
        triggerFeedback(`Started from ${formatDuration(initialTime)}`);
      }

      if (autoPlay) {
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
              setHasStarted(true);
            })
            .catch(() => {
              video.muted = true;
              setIsMuted(true);
              video
                .play()
                .then(() => {
                  setIsPlaying(true);
                  setHasStarted(true);
                })
                .catch(() => setIsPlaying(false));
            });
        }
      }
    };

    const handleTimeUpdate = () => {
      const cur = video.currentTime;
      setCurrentTime(cur);

      // Loop inside clip bounds if in clip mode
      if (clipRange?.isClip && clipRange.end && cur >= clipRange.end) {
        video.currentTime = clipRange.start || 0;
        return;
      }

      if (onTimeUpdate) {
        onTimeUpdate(cur, video.duration);
      }

      // Throttled watch history tracking (~every 3 seconds)
      const now = Date.now();
      if (onTimeProgress && video.duration && now - lastProgressSaveRef.current > 3000) {
        lastProgressSaveRef.current = now;
        onTimeProgress(cur, video.duration);
      }
    };

    const handleEnded = () => {
      if (isLoopingRef.current) {
        video.currentTime = 0;
        video.play().catch(() => {});
        setIsPlaying(true);
        return;
      }

      setIsPlaying(false);
      if (onTimeProgress && video.duration) {
        onTimeProgress(video.duration, video.duration);
      }

      if (sleepTimerRef.current === 'End of video') {
        setSleepTimer('Off');
        triggerFeedback('Sleep timer: Playback finished 🌙');
        return;
      }

      // 5s Up Next Autoplay Countdown
      if (nextVideo && onPlayNext) {
        setShowAutoplayCountdown(true);
        setCountdownSeconds(5);
        if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

        countdownIntervalRef.current = setInterval(() => {
          setCountdownSeconds((prev) => {
            if (prev <= 1) {
              clearInterval(countdownIntervalRef.current);
              setShowAutoplayCountdown(false);
              onPlayNext();
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setHasStarted(true);
      setShowAutoplayCountdown(false);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };

    const handlePause = () => setIsPlaying(false);

    // HLS Adaptive Bitrate Stream Support (dynamically loaded only for .m3u8 / HLS streams)
    let hlsInstance = null;
    let isCancelled = false;
    if (resolvedSrc && (resolvedSrc.includes('.m3u8') || resolvedSrc.includes('/hls/'))) {
      (async () => {
        try {
          const { default: Hls } = await import('hls.js');
          if (isCancelled) return;
          if (Hls.isSupported()) {
            hlsInstance = new Hls({
              capLevelToPlayerSize: false,
              autoStartLoad: true,
              enableWorker: true
            });
            hlsInstance.loadSource(resolvedSrc);
            hlsInstance.attachMedia(video);

            hlsInstance.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
              if (data.levels && data.levels.length > 0) {
                const seenHeights = new Set();
                const uniqueLevels = [];
                const sorted = [...data.levels].sort((a, b) => (b.height || 0) - (a.height || 0));
                sorted.forEach((lvl) => {
                  if (lvl.height && !seenHeights.has(lvl.height)) {
                    seenHeights.add(lvl.height);
                    uniqueLevels.push(`${lvl.height}p${lvl.height >= 720 ? ' HD' : ''}`);
                  }
                });
                if (uniqueLevels.length > 0) {
                  setAvailableQualities(['Auto', ...uniqueLevels]);
                }
              }
            });

            hlsInstance.on(Hls.Events.LEVEL_SWITCHED, (event, data) => {
              const lvl = hlsInstance.levels[data.level];
              if (lvl && lvl.height) {
                const heightLabel = `${lvl.height}p${lvl.height >= 720 ? ' HD' : ''}`;
                setQuality((prev) => (prev.startsWith('Auto') ? `Auto (${heightLabel})` : prev));
              }
            });

            hlsRef.current = hlsInstance;
          } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = resolvedSrc;
          }
        } catch (err) {
          console.warn('Failed to load hls.js dynamically:', err);
        }
      })();
    }

    const handleEnterPiP = () => setIsPiPActive(true);
    const handleLeavePiP = () => setIsPiPActive(false);

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('enterpictureinpicture', handleEnterPiP);
    video.addEventListener('leavepictureinpicture', handleLeavePiP);

    return () => {
      isCancelled = true;
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('enterpictureinpicture', handleEnterPiP);
      video.removeEventListener('leavepictureinpicture', handleLeavePiP);
      if (hlsInstance) {
        hlsInstance.destroy();
        hlsRef.current = null;
      }
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [resolvedSrc, autoPlay, initialTime]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (showAutoplayCountdown) {
      cancelAutoplay();
    }
    if (videoRef.current.paused) {
      videoRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          setHasStarted(true);
          triggerActionRipple('play');
        })
        .catch((err) => {
          console.warn('Playback error:', err);
        });
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
      triggerActionRipple('pause');
    }
  };

  // Double-Click / Tap to Seek (Left: -10s, Right: +10s)
  const handleVideoClick = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const isLeftSide = clickX < rect.width / 2;

    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
      clickTimeoutRef.current = null;
      // Double click confirmed!
      if (!videoRef.current) return;
      if (isLeftSide) {
        videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
        setSeekRipple({ side: 'left', id: Date.now() });
        triggerFeedback('-10s ⏪');
      } else {
        videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + 10);
        setSeekRipple({ side: 'right', id: Date.now() });
        triggerFeedback('+10s ⏩');
      }
      if (seekRippleTimeoutRef.current) clearTimeout(seekRippleTimeoutRef.current);
      seekRippleTimeoutRef.current = setTimeout(() => {
        setSeekRipple(null);
      }, 650);
    } else {
      // Single click -> debounce slightly to wait for potential second click
      clickTimeoutRef.current = setTimeout(() => {
        clickTimeoutRef.current = null;
        togglePlay();
      }, 260);
    }
  };

  const cancelAutoplay = () => {
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    setShowAutoplayCountdown(false);
  };

  const handleSeek = (e) => {
    const newTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (e) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
      videoRef.current.muted = newVol === 0;
    }
    setIsMuted(newVol === 0);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
    triggerFeedback(nextMuted ? 'Muted' : 'Unmuted');
  };

  // Scroll wheel volume control on player
  const handleWheel = (e) => {
    e.preventDefault();
    if (!videoRef.current) return;
    const delta = e.deltaY < 0 ? 0.05 : -0.05;
    const newVol = Math.max(0, Math.min(1, Math.round((volume + delta) * 100) / 100));
    setVolume(newVol);
    videoRef.current.volume = newVol;
    const isNowMuted = newVol === 0;
    videoRef.current.muted = isNowMuted;
    setIsMuted(isNowMuted);
    triggerFeedback(`🔊 ${Math.round(newVol * 100)}%`);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(console.error);
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(console.error);
    }
  };

  // Native Browser Picture-in-Picture API
  const togglePictureInPicture = async () => {
    if (!videoRef.current) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPiPActive(false);
        triggerFeedback('Exited Picture-in-Picture');
      } else if (document.pictureInPictureEnabled) {
        await videoRef.current.requestPictureInPicture();
        setIsPiPActive(true);
        triggerFeedback('Picture in Picture (p)');
      } else {
        triggerFeedback('PiP not supported');
      }
    } catch (err) {
      console.warn('PiP error:', err);
    }
  };

  const handleSpeedChange = (speed) => {
    setPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSettings(false);
    triggerFeedback(`${speed}x Speed`);
  };

  const handleMouseMove = () => {
    setShowControls(true);
    clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && !showAutoplayCountdown) setShowControls(false);
    }, 2500);
  };

  // Scrubber hover time calculation
  const handleProgressMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, offsetX / rect.width));
    setHoverTime(ratio * (duration || 100));
    setHoverPosition(offsetX);
  };

  const handleProgressMouseLeave = () => {
    setHoverTime(null);
  };

  // Chapters are shown only when real metadata is supplied by the caller.
  const activeChapters = Array.isArray(chapters)
    ? chapters.filter((chapter) =>
        chapter && Number.isFinite(Number(chapter.start)) && typeof chapter.title === 'string'
      )
    : [];

  const currentChapter = activeChapters.reduce((acc, ch) => {
    return currentTime >= ch.start ? ch : acc;
  }, activeChapters[0]);

  const hoverChapter = hoverTime !== null ? activeChapters.reduce((acc, ch) => {
    return hoverTime >= ch.start ? ch : acc;
  }, activeChapters[0]) : null;

  const isNearEnd = duration > 20 && currentTime >= duration - 15;
  const showEndCards = !isEndCardsDismissed && !clipRange && (isNearEnd || showAutoplayCountdown);

  // YouTube Standard Keyboard Shortcuts
  usePlayerShortcuts({
    videoRef,
    isPlaying,
    duration,
    playbackRate,
    onToggleTheater,
    onOpenMiniplayer,
    togglePlay,
    toggleMute,
    toggleFullscreen,
    togglePictureInPicture,
    setSubtitleLanguage,
    handleSpeedChange,
    triggerFeedback,
  });

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;
  const qualities = availableQualities;

  return (
    <div className={`player-wrapper ${isAmbient ? 'player-wrapper--ambient' : ''}`}>
      {/* YouTube Authentic Rectangular Ambient Mode (No Oval / Ellipse Distortions) */}
      {isAmbient && (
        <div
          className={`player-ambient-glow ${isPlaying ? 'player-ambient-glow--playing' : ''}`}
          style={{
            backgroundImage: `url(${poster})`,
          }}
        />
      )}

      <div
        ref={containerRef}
        className={`player-container ${!showControls && isPlaying ? 'player-container--hide-cursor' : ''}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => isPlaying && setShowControls(false)}
        onWheel={handleWheel}
      >
        <video
          ref={videoRef}
          src={resolvedSrc}
          poster={poster}
          className="player-video"
          onClick={handleVideoClick}
          playsInline
          loop={isLooping}
        />

        {/* Clip Mode Active Banner */}
        {clipRange?.isClip && (
          <div className="player-clip-banner animate-fadeIn">
            <div className="player-clip-banner__info">
              <span className="player-clip-banner__tag">✂️ Clip</span>
              <span className="player-clip-banner__title text-truncate">
                {clipRange.title || 'Playing Clip'}
              </span>
              <span className="player-clip-banner__time">
                ({formatDuration(clipRange.start)} - {formatDuration(clipRange.end)})
              </span>
            </div>
            {onExitClip && (
              <button
                type="button"
                className="player-clip-banner__exit-btn"
                onClick={onExitClip}
              >
                Watch full video
              </button>
            )}
          </div>
        )}

        {/* Subtitles Overlay */}
        {subtitleLanguage !== 'Off' && (
          <div className="player-subtitles-overlay">
            <span className="player-subtitles-text">
              {subtitleLanguage === 'Hindi'
                ? 'OnePlay पर बेहतरीन 4K वीडियो स्ट्रीमिंग का आनंद लें'
                : subtitleLanguage === 'Spanish'
                ? 'Disfruta de la mejor experiencia de vídeo en OnePlay'
                : 'Experience high quality crystal-clear streaming on OnePlay'}
            </span>
          </div>
        )}

        {/* YouTube Iconic Stats for Nerds HUD */}
        {statsForNerds && (
          <div className="player-stats-nerds">
            <div className="player-stats-nerds__header">
              <span className="player-stats-nerds__title">Stats for nerds</span>
              <button
                type="button"
                className="player-stats-nerds__close"
                onClick={() => setStatsForNerds(false)}
                aria-label="Close"
              >
                <X size={14} />
              </button>
            </div>
            <div className="player-stats-nerds__grid">
              <span className="nerd-key">Video ID / sPID:</span>
              <span className="nerd-val">op_{Math.abs((title || 'video').split('').reduce((a,c) => (a<<5)-a+c.charCodeAt(0), 0)).toString(16)} / {playbackRate}x</span>

              <span className="nerd-key">Viewport / Frames:</span>
              <span className="nerd-val">
                {containerRef.current ? `${containerRef.current.clientWidth}x${containerRef.current.clientHeight}` : 'Unavailable'}
                {' / '}
                {videoRef.current?.getVideoPlaybackQuality?.().droppedVideoFrames ?? 0} dropped
              </span>

              <span className="nerd-key">Current / Optimal Res:</span>
              <span className="nerd-val">
                {videoRef.current?.videoWidth ? `${videoRef.current.videoWidth}x${videoRef.current.videoHeight}` : 'Unavailable'}
                {' / '}
                {quality}
              </span>

              <span className="nerd-key">Volume / Normalized:</span>
              <span className="nerd-val">{isMuted ? '0%' : `${Math.round(volume * 100)}%`} / 100%</span>

              <span className="nerd-key">Codecs:</span>
              <span className="nerd-val">{videoRef.current?.getAttribute('data-codec') || 'Codec not exposed by browser'}</span>

              <span className="nerd-key">Connection Speed:</span>
              <span className="nerd-val">{getConnectionKbps() ? `${getConnectionKbps()} Kbps (browser estimate)` : 'Unavailable'}</span>

              <span className="nerd-key">Buffer Health:</span>
              <span className="nerd-val">{getBufferHealth().toFixed(2)} s</span>
            </div>
          </div>
        )}

        {/* Shortcut feedback indicator */}
        {feedbackPill && (
          <div className="player-feedback-pill">
            <span>{feedbackPill}</span>
          </div>
        )}

        {/* YouTube Double-Click Seek Animated Ripples */}
        {seekRipple && (
          <div
            key={seekRipple.id}
            className={`player-double-seek-ripple player-double-seek-ripple--${seekRipple.side}`}
          >
            <div className="player-double-seek-content">
              <span className="player-seek-arrows">
                {seekRipple.side === 'left' ? '◀◀◀' : '▶▶▶'}
              </span>
              <span>10 seconds</span>
            </div>
          </div>
        )}

        {/* Autoplay Next Countdown Overlay */}
        {showAutoplayCountdown && nextVideo && (
          <div className="player-autoplay-overlay">
            <span className="player-autoplay-label">Up next in</span>
            <div className="player-autoplay-timer-circle">
              <svg width="68" height="68">
                <circle
                  cx="34"
                  cy="34"
                  r="28"
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="34"
                  cy="34"
                  r="28"
                  stroke="var(--color-primary)"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray="176"
                  strokeDashoffset={176 - (176 * countdownSeconds) / 5}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 1s linear' }}
                />
              </svg>
              <span className="player-autoplay-timer-val">{countdownSeconds}</span>
            </div>

            <div className="player-autoplay-next-info">
              <img
                src={nextVideo.thumbnail}
                alt={nextVideo.title}
                className="player-autoplay-next-thumb"
              />
              <div className="player-autoplay-next-text">
                <h4 className="player-autoplay-next-title">{nextVideo.title}</h4>
                <p className="player-autoplay-next-channel">{nextVideo.channel.name}</p>
              </div>
            </div>

            <div className="player-autoplay-actions">
              <button
                type="button"
                className="player-autoplay-cancel-btn"
                onClick={cancelAutoplay}
              >
                Cancel
              </button>
              <button
                type="button"
                className="player-autoplay-play-btn"
                onClick={() => {
                  cancelAutoplay();
                  onPlayNext();
                }}
              >
                <span>Play Now</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* YouTube End-Screen Interactive Cards (Active in the last 15s) */}
        {showEndCards && !showAutoplayCountdown && (nextVideo || channel) && (
          <div className="player-end-cards-overlay animate-fadeIn">
            <div className="player-end-cards-container">
              {/* Next Video Card */}
              {nextVideo && (
                <div
                  className="player-end-card player-end-card--video"
                  onClick={() => onPlayNext && onPlayNext()}
                >
                  <div className="player-end-card__thumb-wrap">
                    <img
                      src={nextVideo.thumbnail}
                      alt={nextVideo.title}
                      className="player-end-card__thumb"
                    />
                    <span className="player-end-card__badge">Watch Next</span>
                    <span className="player-end-card__duration">
                      {formatDuration(nextVideo.duration || 180)}
                    </span>
                  </div>
                  <div className="player-end-card__info">
                    <h4 className="player-end-card__title text-truncate-2">
                      {nextVideo.title}
                    </h4>
                    <p className="player-end-card__author">
                      {nextVideo.channel?.name}
                    </p>
                  </div>
                </div>
              )}

              {/* Channel Subscribe Card */}
              {channel && (
                <div className="player-end-card player-end-card--channel">
                  <img
                    src={channel.avatar}
                    alt={channel.name}
                    className="player-end-card__avatar"
                  />
                  <h4 className="player-end-card__channel-name">{channel.name}</h4>
                  <span className="player-end-card__sub-count">
                    {formatSubscribers(channel.subscribers || 0)}
                  </span>
                  <button
                    type="button"
                    className={`player-end-card__sub-btn ${
                      isEndCardSubscribed ? 'player-end-card__sub-btn--active' : ''
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsEndCardSubscribed(!isEndCardSubscribed);
                      triggerFeedback(
                        isEndCardSubscribed
                          ? `Unsubscribed from ${channel.name}`
                          : `Subscribed to ${channel.name}!`
                      );
                    }}
                  >
                    {isEndCardSubscribed ? 'Subscribed' : 'Subscribe'}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              className="player-end-cards-close"
              onClick={(e) => {
                e.stopPropagation();
                setIsEndCardsDismissed(true);
              }}
              title="Dismiss end screen"
              aria-label="Dismiss end screen"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Floating Center Play Button ONLY before initial playback begins */}
        {!isPlaying && !hasStarted && !showAutoplayCountdown && (
          <button className="player-center-btn" onClick={togglePlay} aria-label="Play video">
            <Play size={40} fill="#ffffff" color="#ffffff" stroke="#ffffff" />
          </button>
        )}

        {/* YouTube Center Action Ripple: Play & Pause Animated Icons */}
        {actionIcon && (
          <div key={actionKey} className="player-action-ripple">
            {actionIcon === 'play' ? (
              <Play size={36} fill="#ffffff" color="#ffffff" stroke="#ffffff" />
            ) : (
              <Pause size={36} fill="#ffffff" color="#ffffff" stroke="#ffffff" />
            )}
          </div>
        )}

        {/* Sleek Custom Controls Overlay */}
        <div className={`player-controls ${showControls || !isPlaying ? 'player-controls--visible' : ''}`}>
          {/* Progress Bar with Hover Timestamp Tooltip */}
          <div
            className="player-progress-container"
            onMouseMove={handleProgressMouseMove}
            onMouseLeave={handleProgressMouseLeave}
          >
            {/* Scrubber Hover Live Thumbnail Preview Window, Chapter Title & Timestamp */}
            {hoverTime !== null && (
              <div
                className="player-scrubber-preview-card"
                style={{ left: `${hoverPosition}px` }}
              >
                <div className="player-scrubber-preview-thumb-wrap">
                  <img
                    src={poster}
                    alt="Preview"
                    className="player-scrubber-preview-img"
                  />
                  <div className="player-scrubber-preview-overlay" />
                </div>
                <div className="player-scrubber-preview-details">
                  <span className="player-scrubber-preview-time">
                    {formatDuration(hoverTime)}
                  </span>
                  {hoverChapter && (
                    <span className="player-scrubber-preview-chapter">
                      • {hoverChapter.title}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* YouTube Segmented Chapter Marks Track */}
            <div className="player-chapters-track">
              {activeChapters.map((ch, idx) => {
                const nextStart = idx < activeChapters.length - 1 ? activeChapters[idx + 1].start : (duration || 100);
                const segDuration = Math.max(1, nextStart - ch.start);
                const segPercent = duration ? (segDuration / duration) * 100 : 100;
                return (
                  <div
                    key={idx}
                    className="player-chapter-segment"
                    style={{ width: `${segPercent}%` }}
                    title={`${ch.title} (${formatDuration(ch.start)})`}
                  />
                );
              })}
            </div>

            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="player-progress-slider"
              style={{
                background: `linear-gradient(to right, #f1f1f1 ${progressPercent}%, rgba(255, 255, 255, 0.25) ${progressPercent}%)`
              }}
            />
          </div>

          <div className="player-controls-bottom">
            <div className="player-controls-left">
              <button className="player-btn" onClick={togglePlay} aria-label={isPlaying ? 'Pause (k)' : 'Play (k)'} title="Play/Pause (k)">
                {isPlaying ? <Pause size={22} fill="#ffffff" color="#ffffff" stroke="#ffffff" /> : <Play size={22} fill="#ffffff" color="#ffffff" stroke="#ffffff" />}
              </button>

              <button className="player-btn" onClick={() => { if (videoRef.current) videoRef.current.currentTime -= 10; triggerFeedback('-10s ⏪'); }} aria-label="Rewind 10s (j)" title="Rewind 10s (j)">
                <RotateCcw size={18} />
              </button>

              <div className="player-volume-group">
                <button className="player-btn" onClick={toggleMute} aria-label="Volume (m)" title="Mute (m)">
                  {isMuted || volume === 0 ? <VolumeX size={22} /> : <Volume2 size={22} />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="player-volume-slider"
                />
              </div>

              <div className="player-time">
                <span>{formatDuration(currentTime)}</span>
                <span> / </span>
                <span>{formatDuration(duration)}</span>
                {currentChapter && (
                  <span className="player-active-chapter-name" title="Current chapter">
                    • {currentChapter.title}
                  </span>
                )}
              </div>
            </div>

            <div className="player-controls-right">
              {/* Subtitles / CC button */}
              <button
                className={`player-btn ${subtitleLanguage !== 'Off' ? 'player-btn--active' : ''}`}
                onClick={() => {
                  const nextSub = subtitleLanguage === 'Off' ? 'English' : 'Off';
                  setSubtitleLanguage(nextSub);
                  triggerFeedback(`Subtitles: ${nextSub}`);
                }}
                aria-label="Subtitles / Closed Captions (c)"
                title="Subtitles / Closed Captions (c)"
              >
                <Subtitles size={19} />
              </button>

              {/* YouTube Style Multi-Tier Settings Menu */}
              <div className="player-settings-wrapper" ref={settingsWrapperRef}>
                <button
                  className={`player-btn ${showSettings ? 'player-btn--active' : ''}`}
                  onClick={() => {
                    setShowSettings(!showSettings);
                    setSettingsView('main');
                  }}
                  aria-label="Settings"
                  title="Settings"
                  style={{ position: 'relative' }}
                >
                  <Settings size={20} />
                  {quality.includes('1080p') && (
                    <span className="player-hd-badge">HD</span>
                  )}
                </button>

                {showSettings && (
                  <div className="yt-settings-menu">
                    {/* Main Settings Panel */}
                    {settingsView === 'main' && (
                      <div className="yt-settings-main-view">
                        {/* Ambient mode */}
                        <div
                          className="yt-settings-item"
                          onClick={() => {
                            setIsAmbient(!isAmbient);
                            triggerFeedback(!isAmbient ? 'Ambient mode on' : 'Ambient mode off');
                          }}
                        >
                          <div className="yt-settings-item__left">
                            <Sparkles size={17} />
                            <span>Ambient mode</span>
                          </div>
                          <div className={`yt-toggle-switch ${isAmbient ? 'yt-toggle-switch--active' : ''}`}>
                            <div className="yt-toggle-thumb" />
                          </div>
                        </div>

                        {/* Annotations */}
                        <div
                          className="yt-settings-item"
                          onClick={() => {
                            setAnnotations(!annotations);
                            triggerFeedback(!annotations ? 'Annotations on' : 'Annotations off');
                          }}
                        >
                          <div className="yt-settings-item__left">
                            <MessageSquare size={17} />
                            <span>Annotations</span>
                          </div>
                          <div className={`yt-toggle-switch ${annotations ? 'yt-toggle-switch--active' : ''}`}>
                            <div className="yt-toggle-thumb" />
                          </div>
                        </div>

                        {/* Playback speed */}
                        <div
                          className="yt-settings-item"
                          onClick={() => setSettingsView('speed')}
                        >
                          <div className="yt-settings-item__left">
                            <Gauge size={17} />
                            <span>Playback speed</span>
                          </div>
                          <div className="yt-settings-item__right">
                            <span className="yt-settings-val">
                              {playbackRate === 1 ? 'Normal' : `${playbackRate}x`}
                            </span>
                            <ChevronRight size={15} />
                          </div>
                        </div>

                        {/* Subtitles / CC */}
                        <div
                          className="yt-settings-item"
                          onClick={() => setSettingsView('subtitles')}
                        >
                          <div className="yt-settings-item__left">
                            <Subtitles size={17} />
                            <span>Subtitles/CC</span>
                          </div>
                          <div className="yt-settings-item__right">
                            <span className="yt-settings-val">{subtitleLanguage}</span>
                            <ChevronRight size={15} />
                          </div>
                        </div>

                        {/* Quality */}
                        <div
                          className="yt-settings-item"
                          onClick={() => setSettingsView('quality')}
                        >
                          <div className="yt-settings-item__left">
                            <Sliders size={17} />
                            <span>Quality</span>
                          </div>
                          <div className="yt-settings-item__right">
                            <span className="yt-settings-val">{quality}</span>
                            <ChevronRight size={15} />
                          </div>
                        </div>

                        {/* Loop video */}
                        <div
                          className="yt-settings-item"
                          onClick={() => {
                            setIsLooping(!isLooping);
                            isLoopingRef.current = !isLooping;
                            triggerFeedback(!isLooping ? 'Loop is On 🔁' : 'Loop is Off');
                          }}
                        >
                          <div className="yt-settings-item__left">
                            <Repeat size={17} />
                            <span>Loop video</span>
                          </div>
                          <div className={`yt-toggle-switch ${isLooping ? 'yt-toggle-switch--active' : ''}`}>
                            <div className="yt-toggle-thumb" />
                          </div>
                        </div>

                        {/* Sleep timer */}
                        <div
                          className="yt-settings-item"
                          onClick={() => setSettingsView('sleeptimer')}
                        >
                          <div className="yt-settings-item__left">
                            <Moon size={17} />
                            <span>Sleep timer</span>
                          </div>
                          <div className="yt-settings-item__right">
                            <span className="yt-settings-val">{sleepTimer}</span>
                            <ChevronRight size={15} />
                          </div>
                        </div>

                        {/* Stats for nerds */}
                        <div
                          className="yt-settings-item"
                          onClick={() => {
                            setStatsForNerds(!statsForNerds);
                            setShowSettings(false);
                            setSettingsView('main');
                            triggerFeedback(!statsForNerds ? 'Stats for nerds on' : 'Stats for nerds off');
                          }}
                        >
                          <div className="yt-settings-item__left">
                            <BarChart2 size={17} />
                            <span>Stats for nerds</span>
                          </div>
                          <div className={`yt-toggle-switch ${statsForNerds ? 'yt-toggle-switch--active' : ''}`}>
                            <div className="yt-toggle-thumb" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Submenu: Playback speed */}
                    {settingsView === 'speed' && (
                      <div className="yt-settings-submenu">
                        <div
                          className="yt-settings-submenu-header"
                          onClick={() => setSettingsView('main')}
                        >
                          <ChevronLeft size={16} />
                          <span>Playback speed</span>
                        </div>
                        <div className="yt-settings-options-list">
                          {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((spd) => (
                            <button
                              key={spd}
                              type="button"
                              className={`yt-settings-option ${playbackRate === spd ? 'yt-settings-option--active' : ''}`}
                              onClick={() => {
                                handleSpeedChange(spd);
                                setSettingsView('main');
                              }}
                            >
                              <span className="yt-option-check">
                                {playbackRate === spd ? <Check size={15} /> : null}
                              </span>
                              <span className="yt-option-label">{spd === 1 ? 'Normal' : `${spd}x`}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Submenu: Quality */}
                    {settingsView === 'quality' && (
                      <div className="yt-settings-submenu">
                        <div
                          className="yt-settings-submenu-header"
                          onClick={() => setSettingsView('main')}
                        >
                          <ChevronLeft size={16} />
                          <span>Quality for current video</span>
                        </div>
                        <div className="yt-settings-options-list">
                          {availableQualities.map((q) => {
                            const isSelected = quality === q || (q === 'Auto' && quality.startsWith('Auto'));
                            return (
                              <button
                                key={q}
                                type="button"
                                className={`yt-settings-option ${isSelected ? 'yt-settings-option--active' : ''}`}
                                onClick={() => {
                                  if (hlsRef.current && hlsRef.current.levels) {
                                    if (q.startsWith('Auto')) {
                                      hlsRef.current.currentLevel = -1;
                                      hlsRef.current.autoLevelEnabled = true;
                                      setQuality('Auto');
                                    } else {
                                      const targetHeight = Number.parseInt(q, 10);
                                      const levelIndex = hlsRef.current.levels.findIndex((level) =>
                                        Number(level.height) === targetHeight
                                      );
                                      if (levelIndex >= 0) {
                                        hlsRef.current.currentLevel = levelIndex;
                                      }
                                      setQuality(q);
                                    }
                                  } else {
                                    setQuality(q);
                                  }
                                  triggerFeedback(`Quality: ${q}`);
                                  setShowSettings(false);
                                  setSettingsView('main');
                                }}
                              >
                                <span className="yt-option-check">
                                  {isSelected ? <Check size={15} /> : null}
                                </span>
                                <span className="yt-option-label">
                                  {q}
                                  {q.includes('HD') && <span className="yt-hd-badge-inline">HD</span>}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Submenu: Subtitles / CC */}
                    {settingsView === 'subtitles' && (
                      <div className="yt-settings-submenu">
                        <div
                          className="yt-settings-submenu-header"
                          onClick={() => setSettingsView('main')}
                        >
                          <ChevronLeft size={16} />
                          <span>Subtitles/CC</span>
                        </div>
                        <div className="yt-settings-options-list">
                          {[
                            { label: 'Off', code: 'Off' },
                            ...(videoRef.current?.textTracks?.length
                              ? Array.from(videoRef.current.textTracks)
                                  .filter((track) => track.kind === 'subtitles' || track.kind === 'captions')
                                  .map((track) => ({ label: track.label || track.language || 'Subtitles', code: track.language || track.label }))
                              : [])
                          ].map((sub) => {
                            const isSelected = subtitleLanguage === sub.code;
                            return (
                              <button
                                key={sub.code}
                                type="button"
                                className={`yt-settings-option ${isSelected ? 'yt-settings-option--active' : ''}`}
                                onClick={() => {
                                  Array.from(videoRef.current?.textTracks || []).forEach((track) => {
                                    track.mode = sub.code === 'Off' || track.language !== sub.code ? 'disabled' : 'showing';
                                  });
                                  setSubtitleLanguage(sub.code);
                                  triggerFeedback(`Subtitles: ${sub.label}`);
                                  setShowSettings(false);
                                  setSettingsView('main');
                                }}
                              >
                                <span className="yt-option-check">
                                  {isSelected ? <Check size={15} /> : null}
                                </span>
                                <span className="yt-option-label">{sub.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Submenu: Sleep timer */}
                    {settingsView === 'sleeptimer' && (
                      <div className="yt-settings-submenu">
                        <div
                          className="yt-settings-submenu-header"
                          onClick={() => setSettingsView('main')}
                        >
                          <ChevronLeft size={16} />
                          <span>Sleep timer</span>
                        </div>
                        <div className="yt-settings-options-list">
                          {['Off', '10 minutes', '15 minutes', '30 minutes', '45 minutes', '60 minutes', 'End of video'].map((timerOpt) => {
                            const isSelected = sleepTimer === timerOpt;
                            return (
                              <button
                                key={timerOpt}
                                type="button"
                                className={`yt-settings-option ${isSelected ? 'yt-settings-option--active' : ''}`}
                                onClick={() => {
                                  handleSelectSleepTimer(timerOpt);
                                  setShowSettings(false);
                                  setSettingsView('main');
                                }}
                              >
                                <span className="yt-option-check">
                                  {isSelected ? <Check size={15} /> : null}
                                </span>
                                <span className="yt-option-label">{timerOpt}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Native Browser Picture-in-Picture Button */}
              <button
                className={`player-btn ${isPiPActive ? 'player-btn--active' : ''}`}
                onClick={togglePictureInPicture}
                aria-label="Picture in Picture (p)"
                title="Picture in Picture (p)"
              >
                <PictureInPicture2 size={18} />
              </button>

              {/* Miniplayer toggle */}
              {onOpenMiniplayer && (
                <button
                  className="player-btn"
                  onClick={onOpenMiniplayer}
                  aria-label="Picture in Picture / Miniplayer (i)"
                  title="Miniplayer (i)"
                >
                  <PictureInPicture size={18} />
                </button>
              )}

              {/* Theater Mode toggle */}
              {onToggleTheater && (
                <button
                  className={`player-btn ${isTheater ? 'player-btn--active' : ''}`}
                  onClick={onToggleTheater}
                  aria-label="Theater Mode (t)"
                  title="Theater Mode (t)"
                >
                  <Tv size={18} />
                </button>
              )}

              <button className="player-btn" onClick={toggleFullscreen} aria-label="Fullscreen (f)" title="Fullscreen (f)">
                {isFullscreen ? <Minimize size={22} /> : <Maximize size={22} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Player;
