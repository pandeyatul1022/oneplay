import { useState, useRef, useEffect } from 'react';
import { Search, X, Check, Volume2, ArrowUpDown } from 'lucide-react';
import { formatDuration } from '../../../utils/formatTime.js';
import './TranscriptPanel.css';

export function TranscriptPanel({
  transcript = [],
  currentTime = 0,
  onSeek,
  onClose,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const activeLineRef = useRef(null);
  const listContainerRef = useRef(null);

  // Filter transcript lines based on user search query
  const filteredLines = transcript.filter((item) =>
    item.text.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  // Find active line matching current playback time
  const activeIndex = transcript.findIndex(
    (item) => currentTime >= item.start && currentTime < (item.end || item.start + 15)
  );

  // Auto-scroll to active line
  useEffect(() => {
    if (autoScroll && activeLineRef.current && listContainerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [activeIndex, autoScroll]);

  return (
    <div className="transcript-panel animate-fadeIn">
      {/* Header */}
      <div className="transcript-header">
        <div className="transcript-header__left">
          <h3 className="transcript-title">Transcript</h3>
          <span className="transcript-lang-badge">English (Auto)</span>
        </div>

        <div className="transcript-header__actions">
          <button
            type="button"
            className={`transcript-autoscroll-btn ${autoScroll ? 'transcript-autoscroll-btn--active' : ''}`}
            onClick={() => setAutoScroll(!autoScroll)}
            title={autoScroll ? 'Auto-scroll is On' : 'Auto-scroll is Off'}
          >
            <ArrowUpDown size={14} />
            <span>{autoScroll ? 'Sync on' : 'Sync off'}</span>
          </button>
          <button
            type="button"
            className="transcript-close-btn"
            onClick={onClose}
            aria-label="Close transcript"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* In-transcript Search Bar */}
      <div className="transcript-search-wrap">
        <Search size={15} className="transcript-search-icon" />
        <input
          type="text"
          className="transcript-search-input"
          placeholder="Search in transcript..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="transcript-search-clear"
            onClick={() => setSearchQuery('')}
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Transcript Items List */}
      <div className="transcript-list" ref={listContainerRef}>
        {filteredLines.length === 0 ? (
          <div className="transcript-empty">
            <p>No matching lines found for "{searchQuery}".</p>
          </div>
        ) : (
          filteredLines.map((line) => {
            const isActive = transcript[activeIndex]?.id === line.id;
            return (
              <div
                key={line.id}
                ref={isActive ? activeLineRef : null}
                className={`transcript-item ${isActive ? 'transcript-item--active' : ''}`}
                onClick={() => onSeek && onSeek(line.start)}
                title={`Click to jump to ${formatDuration(line.start)}`}
              >
                <button
                  type="button"
                  className="transcript-item__time"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSeek) onSeek(line.start);
                  }}
                >
                  {formatDuration(line.start)}
                </button>
                <p className="transcript-item__text">
                  {line.text}
                </p>
                {isActive && (
                  <span className="transcript-item__live-indicator">
                    <Volume2 size={13} />
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default TranscriptPanel;

