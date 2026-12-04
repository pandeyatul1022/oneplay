import { useNavigate, useLocation } from 'react-router-dom';
import {
  ListMusic,
  Play,
  X,
  ChevronUp,
  ChevronDown,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../../../store/AppContext.jsx';
import { formatDuration } from '../../../utils/formatTime.js';
import './QueueDrawer.css';

export default function QueueDrawer() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    sessionQueue = [],
    isQueueDrawerOpen,
    toggleQueueDrawer,
    setQueueDrawerOpen,
    removeFromQueue,
    clearQueue,
  } = useApp();

  if (sessionQueue.length === 0) {
    return null;
  }

  const handlePlayQueue = (index = 0) => {
    if (sessionQueue[index]) {
      navigate(`/watch/${sessionQueue[index].id}?list=queue&index=${index}`);
      setQueueDrawerOpen(false);
    }
  };

  return (
    <div className={`queue-drawer ${isQueueDrawerOpen ? 'queue-drawer--open' : ''} animate-fadeIn`}>
      {/* Minimized Docked Bar */}
      {!isQueueDrawerOpen ? (
        <div className="queue-drawer__mini-bar" onClick={toggleQueueDrawer}>
          <div className="queue-drawer__mini-left">
            <div className="queue-drawer__mini-icon">
              <ListMusic size={18} />
            </div>
            <div className="queue-drawer__mini-info">
              <span className="queue-drawer__mini-title">Queue</span>
              <span className="queue-drawer__mini-count">
                • {sessionQueue.length} {sessionQueue.length === 1 ? 'video' : 'videos'}
              </span>
            </div>
          </div>

          <div className="queue-drawer__mini-actions" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="queue-drawer__action-btn"
              onClick={() => handlePlayQueue(0)}
              title="Play Queue"
            >
              <Play size={15} fill="currentColor" />
            </button>
            <button
              type="button"
              className="queue-drawer__action-btn"
              onClick={toggleQueueDrawer}
              title="Expand Queue"
            >
              <ChevronUp size={16} />
            </button>
            <button
              type="button"
              className="queue-drawer__action-btn queue-drawer__action-btn--close"
              onClick={clearQueue}
              title="Close and clear queue"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      ) : (
        /* Expanded Drawer Panel */
        <div className="queue-drawer__panel animate-fadeInUp">
          <div className="queue-drawer__header">
            <div className="queue-drawer__header-left">
              <ListMusic size={18} className="queue-drawer__header-icon" />
              <h3 className="queue-drawer__title">
                Queue ({sessionQueue.length})
              </h3>
            </div>

            <div className="queue-drawer__header-actions">
              <button
                type="button"
                className="queue-drawer__pill-btn"
                onClick={() => handlePlayQueue(0)}
                title="Play all in queue"
              >
                <Play size={13} fill="currentColor" />
                <span>Play all</span>
              </button>
              <button
                type="button"
                className="queue-drawer__pill-btn queue-drawer__pill-btn--danger"
                onClick={clearQueue}
                title="Clear all videos"
              >
                <Trash2 size={13} />
                <span>Clear</span>
              </button>
              <button
                type="button"
                className="queue-drawer__close-btn"
                onClick={toggleQueueDrawer}
                title="Minimize queue"
              >
                <ChevronDown size={18} />
              </button>
            </div>
          </div>

          {/* Video List */}
          <div className="queue-drawer__list">
            {sessionQueue.map((item, idx) => (
              <div key={`${item.id}_${idx}`} className="queue-drawer__item">
                <span className="queue-drawer__item-index">{idx + 1}</span>

                <div
                  className="queue-drawer__item-thumb-wrap"
                  onClick={() => handlePlayQueue(idx)}
                >
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="queue-drawer__item-thumb"
                  />
                  <span className="queue-drawer__item-duration">
                    {formatDuration(item.duration || 180)}
                  </span>
                  <div className="queue-drawer__item-hover-play">
                    <Play size={14} fill="#ffffff" />
                  </div>
                </div>

                <div
                  className="queue-drawer__item-info"
                  onClick={() => handlePlayQueue(idx)}
                >
                  <h4 className="queue-drawer__item-title text-truncate-2" title={item.title}>
                    {item.title}
                  </h4>
                  <span className="queue-drawer__item-channel">
                    {item.channel?.name || 'OnePlay Creator'}
                  </span>
                </div>

                <button
                  type="button"
                  className="queue-drawer__item-remove"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromQueue(item.id);
                  }}
                  title="Remove from queue"
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

