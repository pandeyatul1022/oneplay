import { useState } from 'react';
import { X, ListPlus, Lock, Globe } from 'lucide-react';
import { useApp } from '../../../store/AppContext.jsx';
import './CreatePlaylistModal.css';

export default function CreatePlaylistModal({ isOpen, onClose, initialVideo = null, onCreated }) {
  const { createPlaylist } = useApp();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [privacy, setPrivacy] = useState('public');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    createPlaylist({
      name: name.trim(),
      description: description.trim(),
      privacy,
      video: initialVideo,
    });

    setName('');
    setDescription('');
    setPrivacy('public');
    if (onCreated) onCreated();
    onClose();
  };

  return (
    <div className="playlist-modal-overlay" onClick={onClose}>
      <div
        className="playlist-modal animate-fadeInUp"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-playlist-title"
      >
        <div className="playlist-modal__header">
          <div className="playlist-modal__title-row">
            <ListPlus size={22} color="var(--color-primary)" />
            <h2 id="create-playlist-title">New Playlist</h2>
          </div>
          <button
            type="button"
            className="playlist-modal__close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="playlist-modal__form">
          <div className="playlist-modal__field">
            <label className="playlist-modal__label" htmlFor="pl-name">
              Title (required)
            </label>
            <input
              id="pl-name"
              type="text"
              required
              autoFocus
              maxLength={80}
              className="playlist-modal__input"
              placeholder="e.g. My Favorites, React 19 Mastery"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="playlist-modal__field">
            <label className="playlist-modal__label" htmlFor="pl-desc">
              Description (optional)
            </label>
            <textarea
              id="pl-desc"
              rows={3}
              maxLength={300}
              className="playlist-modal__textarea"
              placeholder="What kind of videos are in this playlist?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="playlist-modal__field">
            <label className="playlist-modal__label" htmlFor="pl-privacy">
              Privacy
            </label>
            <div className="playlist-modal__select-wrapper">
              <select
                id="pl-privacy"
                className="playlist-modal__select"
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value)}
              >
                <option value="public">Public - Anyone can search and view</option>
                <option value="private">Private - Only you can view</option>
              </select>
            </div>
          </div>

          {initialVideo && (
            <div className="playlist-modal__initial-video">
              <span className="playlist-modal__initial-hint">Video to add:</span>
              <span className="playlist-modal__initial-title text-truncate">
                {initialVideo.title}
              </span>
            </div>
          )}

          <div className="playlist-modal__actions">
            <button
              type="button"
              className="playlist-modal__btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="playlist-modal__btn-primary"
              disabled={!name.trim()}
            >
              Create Playlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

