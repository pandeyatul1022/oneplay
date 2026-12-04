import { useState } from 'react';
import { X, Check, Plus, Lock, Globe, Clock, ThumbsUp, ListVideo } from 'lucide-react';
import { useApp } from '../../../store/AppContext.jsx';
import './SaveToPlaylistModal.css';

export default function SaveToPlaylistModal({ isOpen, onClose, video }) {
  const {
    savedVideos,
    toggleSaveVideo,
    likedVideos,
    toggleLikeVideo,
    playlists,
    toggleVideoInPlaylist,
    createPlaylist,
    showToast,
  } = useApp();

  const [isCreatingInline, setIsCreatingInline] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistPrivacy, setNewPlaylistPrivacy] = useState('public');

  if (!isOpen || !video) return null;

  const isWatchLater = savedVideos.some((v) => v.id === video.id);
  const isLiked = likedVideos.some((v) => v.id === video.id);

  const handleToggleWatchLater = () => {
    toggleSaveVideo(video);
  };

  const handleToggleLiked = () => {
    toggleLikeVideo(video);
  };

  const handleTogglePlaylist = (playlistId, playlistName) => {
    toggleVideoInPlaylist(playlistId, video);
    const target = playlists.find((p) => p.id === playlistId);
    const exists = target?.videos?.some((v) => v.id === video.id);
    showToast(
      exists
        ? `Removed from ${playlistName}`
        : `Added to ${playlistName}`,
      'success'
    );
  };

  const handleCreateInline = (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    createPlaylist({
      name: newPlaylistName.trim(),
      description: '',
      privacy: newPlaylistPrivacy,
      video,
    });

    setNewPlaylistName('');
    setIsCreatingInline(false);
  };

  return (
    <div
      className="save-modal-overlay"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className="save-modal animate-fadeInUp"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-modal-title"
      >
        <div className="save-modal__header">
          <h2 id="save-modal-title" className="save-modal__title">
            Save video to...
          </h2>
          <button
            type="button"
            className="save-modal__close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="save-modal__body">
          {/* Default System Lists */}
          <label className="save-modal__item">
            <input
              type="checkbox"
              className="save-modal__checkbox"
              checked={isWatchLater}
              onChange={handleToggleWatchLater}
            />
            <div className="save-modal__item-info">
              <Clock size={16} className="save-modal__item-icon" />
              <span>Watch Later</span>
            </div>
            <Lock size={14} className="save-modal__item-privacy" title="Private" />
          </label>

          <label className="save-modal__item">
            <input
              type="checkbox"
              className="save-modal__checkbox"
              checked={isLiked}
              onChange={handleToggleLiked}
            />
            <div className="save-modal__item-info">
              <ThumbsUp size={16} className="save-modal__item-icon" />
              <span>Liked Videos</span>
            </div>
            <Lock size={14} className="save-modal__item-privacy" title="Private" />
          </label>

          {/* User Custom Playlists */}
          {playlists.map((playlist) => {
            const isChecked = playlist.videos?.some((v) => v.id === video.id);
            return (
              <label key={playlist.id} className="save-modal__item">
                <input
                  type="checkbox"
                  className="save-modal__checkbox"
                  checked={isChecked}
                  onChange={() => handleTogglePlaylist(playlist.id, playlist.name)}
                />
                <div className="save-modal__item-info">
                  <ListVideo size={16} className="save-modal__item-icon" />
                  <span className="text-truncate">{playlist.name}</span>
                </div>
                {playlist.privacy === 'private' ? (
                  <Lock size={14} className="save-modal__item-privacy" title="Private" />
                ) : (
                  <Globe size={14} className="save-modal__item-privacy" title="Public" />
                )}
              </label>
            );
          })}
        </div>

        <div className="save-modal__footer">
          {isCreatingInline ? (
            <form onSubmit={handleCreateInline} className="save-modal__inline-form">
              <input
                type="text"
                autoFocus
                required
                maxLength={60}
                className="save-modal__inline-input"
                placeholder="Enter playlist title..."
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
              />

              <div className="save-modal__inline-row">
                <select
                  className="save-modal__inline-select"
                  value={newPlaylistPrivacy}
                  onChange={(e) => setNewPlaylistPrivacy(e.target.value)}
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                </select>

                <div className="save-modal__inline-buttons">
                  <button
                    type="button"
                    className="save-modal__inline-btn-text"
                    onClick={() => setIsCreatingInline(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="save-modal__inline-btn-submit"
                    disabled={!newPlaylistName.trim()}
                  >
                    Create
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <button
              type="button"
              className="save-modal__create-btn"
              onClick={() => setIsCreatingInline(true)}
            >
              <Plus size={18} />
              <span>Create new playlist</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

