import { useState, useRef, useEffect } from 'react';
import { X, UploadCloud, Film, CheckCircle, Loader2, AlertCircle, Smartphone } from 'lucide-react';
import { VIDEO_CATEGORIES } from '../../../constants/categories.js';
import { useApp } from '../../../store/AppContext.jsx';
import {
  validateVideoTitle,
  validateVideoFile,
  validateThumbnailUrl,
  MAX_VIDEO_SIZE_BYTES,
} from '../../../utils/validators.js';
import { saveVideoFile, uploadVideoFile } from '../../../services/videoStorage.js';
import { useModalAccessibility } from '../../../hooks/useModalAccessibility.js';
import './UploadModal.css';

function UploadModal({ isOpen, onClose, onUploadSuccess }) {
  const { addUserVideo, currentUser } = useApp();
  const dialogRef = useModalAccessibility(isOpen, onClose);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Tech & AI');
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState('');
  const [videoDuration, setVideoDuration] = useState(180);
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isShort, setIsShort] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const fileInputRef = useRef(null);

  // ── cleanup blob URL on unmount / new file ─────────────────
  useEffect(() => {
    return () => {
      if (videoPreviewUrl && videoPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(videoPreviewUrl);
      }
    };
  }, [videoPreviewUrl]);

  // ── reset form when modal opens ────────────────────────────
  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDescription('');
      setCategory('Tech & AI');
      setVideoFile(null);
      setVideoPreviewUrl('');
      setVideoDuration(180);
      setThumbnailUrl('');
      setIsUploading(false);
      setUploadProgress(0);
      setIsShort(false);
      setError('');
      setIsSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // ── file selection handler ─────────────────────────────────

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type & size
    const validation = validateVideoFile(file);
    if (!validation.valid) {
      setError(validation.error);
      // Reset the file input so the same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setError('');
    setVideoFile(file);

    // Revoke previous blob URL to prevent memory leak
    if (videoPreviewUrl && videoPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    const blobUrl = URL.createObjectURL(file);
    setVideoPreviewUrl(blobUrl);

    // Auto-fill title from file name
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
    }

    // Extract real duration & auto-generate thumbnail snapshot
    const tempVideo = document.createElement('video');
    tempVideo.src = blobUrl;
    tempVideo.currentTime = 1;
    tempVideo.onloadedmetadata = () => {
      if (tempVideo.duration && !isNaN(tempVideo.duration)) {
        setVideoDuration(Math.round(tempVideo.duration));
        if (tempVideo.duration <= 60) {
          setIsShort(true);
        }
      }
      if (tempVideo.videoHeight > tempVideo.videoWidth) {
        setIsShort(true);
      }
    };
    tempVideo.onseeked = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = tempVideo.videoWidth || 640;
        canvas.height = tempVideo.videoHeight || 360;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(tempVideo, 0, 0, canvas.width, canvas.height);
        const snapUrl = canvas.toDataURL('image/jpeg', 0.8);
        if (!thumbnailUrl) {
          setThumbnailUrl(snapUrl);
        }
      } catch {
        // ignore CORS / tainted canvas
      }
    };
  };

  // ── submit handler ─────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // ── client-side validation ─────────────────────────────
    if (!videoFile) {
      setError('Please select a video file.');
      return;
    }
    if (!validateVideoTitle(title)) {
      setError('Title must be 3–100 characters.');
      return;
    }

    const thumbCheck = validateThumbnailUrl(thumbnailUrl);
    if (!thumbCheck.valid) {
      setError(thumbCheck.error);
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const videoId = `v_${Date.now()}`;
      let storedVideoUrl = null;

      // ── persist file to IndexedDB ──────────────────────
      if (videoFile) {
        // Simulate progress while saving to IndexedDB
        const progressInterval = setInterval(() => {
          setUploadProgress((prev) => {
            if (prev >= 90) {
              clearInterval(progressInterval);
              return 90;
            }
            return prev + Math.random() * 15;
          });
        }, 200);

        storedVideoUrl = await uploadVideoFile(videoId, videoFile, (progress) => {
          setUploadProgress(Math.min(progress, 95));
        });

        if (storedVideoUrl) {
          setUploadProgress(100);
        } else {
          await saveVideoFile(videoId, videoFile);
        }
        clearInterval(progressInterval);
        setUploadProgress(100);
      }

      const finalThumb =
        thumbnailUrl.trim() ||
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80';

      const newVideo = {
        id: videoId,
        title: title.trim(),
        description: description.trim() || 'Uploaded via OnePlay Studio',
        // Store a marker so the player knows to load from IndexedDB
        videoUrl: storedVideoUrl || (videoFile ? `indexeddb://${videoId}` : 'https://vjs.zencdn.net/v/oceans.mp4'),
        thumbnail: finalThumb,
        duration: videoDuration || 120,
        views: 1,
        likes: 0,
        dislikes: 0,
        category,
        createdAt: new Date().toISOString(),
        isLocal: !!videoFile && !storedVideoUrl,
        isUserUploaded: true,
        isShort: !!isShort,
        song: isShort ? `Original Audio - ${currentUser?.name || 'Creator'}` : undefined,
        fileSize: videoFile?.size || 0,
        channel: {
          id: currentUser?.id || 'my-channel',
          name: currentUser?.name || 'My OnePlay Channel',
          avatar:
            currentUser?.avatar ||
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
          subscribers: currentUser?.subscribers || 120,
          verified: false,
        },
      };

      addUserVideo(newVideo);

      if (isShort) {
        try {
          const existingShorts = JSON.parse(localStorage.getItem('oneplay_user_shorts') || '[]');
          const shortEntry = {
            id: newVideo.id,
            title: newVideo.title,
            videoUrl: newVideo.videoUrl,
            channel: newVideo.channel,
            likes: 0,
            commentsCount: 0,
            song: newVideo.song || `Original Sound - ${newVideo.channel.name}`,
            category: newVideo.category || 'Tech',
            createdAt: newVideo.createdAt,
            isUserUploaded: true,
          };
          localStorage.setItem('oneplay_user_shorts', JSON.stringify([shortEntry, ...existingShorts]));
        } catch (e) {
          console.warn('Failed to cache short locally:', e);
        }
      }

      setIsSuccess(true);
      setTimeout(() => {
        if (onUploadSuccess) onUploadSuccess(newVideo);
        setIsSuccess(false);
        onClose();
      }, 1200);
    } catch (err) {
      console.error('Upload failed:', err);
      setError('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  // ── helpers ────────────────────────────────────────────────

  const maxSizeMB = Math.round(MAX_VIDEO_SIZE_BYTES / (1024 * 1024));

  return (
    <div className="upload-modal-overlay" onClick={onClose}>
      <div ref={dialogRef} className="upload-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="upload-modal-title">
        <div className="upload-modal__header">
          <div className="upload-modal__title-row">
            <Film size={22} color="var(--color-primary)" />
            <h2 id="upload-modal-title">Upload Local Video</h2>
          </div>
          <button className="upload-modal__close-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {isSuccess ? (
          <div className="upload-modal__success">
            <CheckCircle size={48} />
            <h3>Video Published!</h3>
            <p>Your video has been saved and is ready to watch.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="upload-modal__form" noValidate>
            {/* Error banner */}
            {error && (
              <div className="upload-modal__error" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {/* Dropzone */}
            <label className="upload-dropzone">
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/ogg,video/quicktime"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                disabled={isUploading}
              />
              <UploadCloud size={44} className="upload-dropzone__icon" />
              <span className="upload-dropzone__text">
                {videoFile ? (
                  <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>
                    ✓ Selected: {videoFile.name} ({(videoFile.size / (1024 * 1024)).toFixed(1)} MB)
                  </span>
                ) : (
                  'Drag and drop real MP4/WebM video from your device, or browse'
                )}
              </span>
              <span className="upload-dropzone__hint">
                MP4, WebM, OGG, MOV — max {maxSizeMB} MB
              </span>
            </label>

            {/* Video Preview */}
            {videoPreviewUrl && (
              <div
                style={{
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  maxHeight: '180px',
                  background: '#000',
                }}
              >
                <video
                  src={videoPreviewUrl}
                  controls
                  style={{ width: '100%', maxHeight: '180px', objectFit: 'contain' }}
                />
              </div>
            )}

            {/* Upload progress bar */}
            {isUploading && (
              <div className="upload-progress">
                <div className="upload-progress__bar">
                  <div
                    className="upload-progress__fill"
                    style={{ width: `${Math.min(uploadProgress, 100)}%` }}
                  />
                </div>
                <span className="upload-progress__text">
                  {uploadProgress < 100
                    ? `Saving… ${Math.round(uploadProgress)}%`
                    : 'Finalizing…'}
                </span>
              </div>
            )}

            <div className="upload-field">
              <label className="upload-label" htmlFor="upload-title">
                Video Title (required, 3–100 chars)
              </label>
              <input
                id="upload-title"
                type="text"
                required
                maxLength={100}
                className="upload-input"
                placeholder="Add a catchy title for your video"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isUploading}
              />
            </div>

            <div className="upload-field">
              <label className="upload-label" htmlFor="upload-desc">
                Description
              </label>
              <textarea
                id="upload-desc"
                rows={3}
                className="upload-textarea"
                placeholder="Tell viewers what this video is about"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isUploading}
              />
            </div>

            <div className="upload-row">
              <div className="upload-field" style={{ flex: 1 }}>
                <label className="upload-label" htmlFor="upload-category">
                  Category
                </label>
                <select
                  id="upload-category"
                  className="upload-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={isUploading}
                >
                  {VIDEO_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="upload-field" style={{ flex: 1.5 }}>
                <label className="upload-label" htmlFor="upload-thumb">
                  Thumbnail URL (optional, HTTPS only)
                </label>
                <input
                  id="upload-thumb"
                  type="url"
                  className="upload-input"
                  placeholder="Auto-generated or custom https://..."
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  disabled={isUploading}
                />
              </div>
            </div>

            <div className="upload-short-toggle">
              <label className="upload-short-label">
                <input
                  type="checkbox"
                  checked={isShort}
                  onChange={(e) => setIsShort(e.target.checked)}
                  disabled={isUploading}
                  className="upload-short-checkbox"
                />
                <Smartphone size={18} color={isShort ? 'var(--color-primary)' : 'var(--color-text-muted)'} />
                <div className="upload-short-text">
                  <span className="upload-short-title">Publish as OnePlay Short</span>
                  <span className="upload-short-desc">Appears in Shorts feed (vertical 9:16 format)</span>
                </div>
              </label>
            </div>

            <div className="upload-modal__footer">
              <button
                type="button"
                className="upload-btn-secondary"
                onClick={onClose}
                disabled={isUploading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="upload-btn-primary"
                disabled={isUploading || !title.trim()}
              >
                {isUploading ? (
                  <>
                    <Loader2 size={16} className="upload-spinner" />
                    <span>Publishing…</span>
                  </>
                ) : (
                  'Publish Video'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default UploadModal;
