import { useState, useId } from 'react';
import {
  X,
  Copy,
  Check,
  Clock,
  MessageCircle,
  Share2,
  Mail,
  Send
} from 'lucide-react';
import { formatDuration } from '../../../utils/formatTime.js';
import { useModalAccessibility } from '../../../hooks/useModalAccessibility.js';
import './ShareModal.css';

export function ShareModal({
  isOpen,
  onClose,
  video,
  currentTime = 0,
}) {
  const timestampCheckboxId = useId();
  const [includeTimestamp, setIncludeTimestamp] = useState(false);
  const [copied, setCopied] = useState(false);
  const modalRef = useModalAccessibility(isOpen, onClose);

  if (!isOpen || !video) return null;

  const currentSeconds = Math.max(0, Math.floor(currentTime));
  const baseUrl = `${window.location.origin}/watch/${video.id}`;
  const shareUrl = includeTimestamp && currentSeconds > 0
    ? `${baseUrl}?t=${currentSeconds}`
    : baseUrl;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const socialLinks = [
    {
      name: 'WhatsApp',
      icon: MessageCircle,
      color: '#25D366',
      url: `https://api.whatsapp.com/send?text=${encodeURIComponent(`Watch "${video.title}" on OnePlay: ${shareUrl}`)}`,
    },
    {
      name: 'X (Twitter)',
      icon: Send,
      color: '#1DA1F2',
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out "${video.title}" on OnePlay`)}&url=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: 'Facebook',
      icon: Share2,
      color: '#4267B2',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: 'Email',
      icon: Mail,
      color: '#EA4335',
      url: `mailto:?subject=${encodeURIComponent(video.title)}&body=${encodeURIComponent(`Watch this video on OnePlay: ${shareUrl}`)}`,
    },
  ];

  return (
    <div className="share-modal-backdrop" onClick={onClose}>
      <div
        className="share-modal animate-scalePop"
        onClick={(e) => e.stopPropagation()}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
      >
        {/* Header */}
        <div className="share-modal__header">
          <h3 id="share-modal-title" className="share-modal__title">Share</h3>
          <button
            type="button"
            className="share-modal__close-btn"
            onClick={onClose}
            aria-label="Close share dialog"
          >
            <X size={20} />
          </button>
        </div>

        {/* Social Sharing Icons */}
        <div className="share-modal__social-grid">
          {socialLinks.map((item) => (
            <a
              key={item.name}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="share-modal__social-item"
            >
              <div
                className="share-modal__social-bubble"
                style={{ backgroundColor: `${item.color}20`, color: item.color }}
              >
                <item.icon size={22} />
              </div>
              <span className="share-modal__social-name">{item.name}</span>
            </a>
          ))}
        </div>

        {/* Copy Link Input Bar */}
        <div className="share-modal__link-row">
          <input
            type="text"
            readOnly
            value={shareUrl}
            className="share-modal__link-input"
            onClick={(e) => e.target.select()}
          />
          <button
            type="button"
            className={`share-modal__copy-btn ${copied ? 'share-modal__copy-btn--copied' : ''}`}
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <Check size={16} />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy size={16} />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* Start at Timestamp Checkbox */}
        <div className="share-modal__timestamp-row">
          <label htmlFor={timestampCheckboxId} className="share-modal__checkbox-label">
            <input
              id={timestampCheckboxId}
              type="checkbox"
              checked={includeTimestamp}
              onChange={(e) => setIncludeTimestamp(e.target.checked)}
              className="share-modal__checkbox"
            />
            <span className="share-modal__checkbox-text">Start at</span>
          </label>
          <div className="share-modal__time-chip">
            <Clock size={13} />
            <span>{formatDuration(currentSeconds)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShareModal;

