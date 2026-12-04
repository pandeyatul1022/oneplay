import { useState, useEffect } from 'react';
import {
  Scissors,
  X,
  Play,
  Copy,
  Check,
  Clock,
  Sparkles
} from 'lucide-react';
import { formatDuration } from '../../../utils/formatTime.js';
import { useModalAccessibility } from '../../../hooks/useModalAccessibility.js';
import './ClipModal.css';

export function ClipModal({
  isOpen,
  onClose,
  video,
  currentTime = 0,
  duration = 0,
  onPreviewClip,
  showToast,
}) {
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(15);
  const [copied, setCopied] = useState(false);
  const modalRef = useModalAccessibility(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      const start = Math.max(0, Math.floor(currentTime));
      const end = Math.min(Math.floor(duration || start + 60), start + 15);
      setStartTime(start);
      setEndTime(end);
      setTitle(`Best moment from ${video?.title?.slice(0, 40) || 'Video'} ✂️`);
      setCopied(false);
    }
  }, [isOpen, currentTime, duration, video]);

  if (!isOpen || !video) return null;

  const clipDuration = Math.max(5, endTime - startTime);
  const maxEndAllowed = Math.min(Math.floor(duration || 600), startTime + 60);

  const handleStartChange = (val) => {
    const newStart = Math.max(0, Math.min(Number(val), (duration || 600) - 5));
    setStartTime(newStart);
    if (endTime - newStart < 5) {
      setEndTime(Math.min(newStart + 15, duration || 600));
    } else if (endTime - newStart > 60) {
      setEndTime(newStart + 60);
    }
  };

  const handleEndChange = (val) => {
    const newEnd = Math.max(startTime + 5, Math.min(Number(val), startTime + 60, duration || 600));
    setEndTime(newEnd);
  };

  const handleShareClip = () => {
    if (!title.trim()) {
      if (showToast) showToast('Please enter a title for your clip', 'info');
      return;
    }

    const clipUrl = `${window.location.origin}/watch/${video.id}?clip=true&start=${startTime}&end=${endTime}&title=${encodeURIComponent(title.trim())}`;

    // Persist to user's saved clips
    try {
      const saved = JSON.parse(localStorage.getItem('oneplay_saved_clips') || '[]');
      const newClipRecord = {
        id: `clip_${Date.now()}`,
        videoId: video.id,
        videoTitle: video.title,
        thumbnail: video.thumbnail,
        channel: video.channel,
        title: title.trim(),
        start: startTime,
        end: endTime,
        duration: clipDuration,
        createdAt: new Date().toISOString(),
        url: clipUrl,
      };
      localStorage.setItem('oneplay_saved_clips', JSON.stringify([newClipRecord, ...saved]));
    } catch {
      // silent
    }

    navigator.clipboard.writeText(clipUrl);
    setCopied(true);
    if (showToast) showToast('✂️ Clip link copied to clipboard!', 'success');
    setTimeout(() => {
      setCopied(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="clip-modal-backdrop" onClick={onClose}>
      <div
        className="clip-modal animate-scalePop"
        onClick={(e) => e.stopPropagation()}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="clip-modal-title"
      >
        {/* Header */}
        <div className="clip-modal__header">
          <div className="clip-modal__header-left">
            <div className="clip-modal__icon-bubble">
              <Scissors size={18} />
            </div>
            <div>
              <h3 id="clip-modal-title" className="clip-modal__title">Create clip</h3>
              <span className="clip-modal__subtitle">Select a 5 to 60-second snippet</span>
            </div>
          </div>
          <button
            type="button"
            className="clip-modal__close-btn"
            onClick={onClose}
            aria-label="Close clip dialog"
          >
            <X size={20} />
          </button>
        </div>

        {/* Video context preview pill */}
        <div className="clip-modal__preview-card">
          <img src={video.thumbnail} alt={video.title} className="clip-modal__preview-thumb" />
          <div className="clip-modal__preview-info">
            <h4 className="clip-modal__preview-title text-truncate">{video.title}</h4>
            <span className="clip-modal__preview-channel">{video.channel?.name}</span>
          </div>
        </div>

        {/* Title Input */}
        <div className="clip-modal__input-group">
          <label className="clip-modal__label">
            <span>Add a title (required)</span>
            <span className="clip-modal__char-count">{title.length}/140</span>
          </label>
          <input
            type="text"
            className="clip-modal__text-input"
            placeholder="What's this clip about?"
            value={title}
            maxLength={140}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
          />
        </div>

        {/* Scrubber & Segment Selectors */}
        <div className="clip-modal__segment-box">
          <div className="clip-modal__time-row">
            <div className="clip-modal__time-col">
              <span className="clip-modal__time-label">Start time</span>
              <div className="clip-modal__time-val">{formatDuration(startTime)}</div>
              <input
                type="range"
                min={0}
                max={Math.max(0, (duration || 600) - 5)}
                value={startTime}
                onChange={(e) => handleStartChange(e.target.value)}
                className="clip-modal__slider"
              />
            </div>

            <div className="clip-modal__duration-badge">
              <Clock size={13} />
              <span>{clipDuration}s clip</span>
            </div>

            <div className="clip-modal__time-col">
              <span className="clip-modal__time-label">End time</span>
              <div className="clip-modal__time-val">{formatDuration(endTime)}</div>
              <input
                type="range"
                min={startTime + 5}
                max={maxEndAllowed}
                value={endTime}
                onChange={(e) => handleEndChange(e.target.value)}
                className="clip-modal__slider"
              />
            </div>
          </div>

          {/* Visual Timeline bar */}
          <div className="clip-modal__timeline-visual">
            <div
              className="clip-modal__timeline-active"
              style={{
                left: `${(startTime / (duration || 1)) * 100}%`,
                width: `${((endTime - startTime) / (duration || 1)) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="clip-modal__actions">
          {onPreviewClip && (
            <button
              type="button"
              className="clip-modal__preview-btn"
              onClick={() => onPreviewClip(startTime, endTime)}
            >
              <Play size={16} fill="currentColor" />
              <span>Preview Clip</span>
            </button>
          )}

          <button
            type="button"
            className={`clip-modal__share-btn ${copied ? 'clip-modal__share-btn--copied' : ''}`}
            onClick={handleShareClip}
          >
            {copied ? (
              <>
                <Check size={16} />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Copy size={16} />
                <span>Share Clip</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ClipModal;

