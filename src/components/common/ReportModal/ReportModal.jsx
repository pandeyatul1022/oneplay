import { useState } from 'react';
import {
  Flag,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldAlert
} from 'lucide-react';
import { useApp } from '../../../store/AppContext.jsx';
import './ReportModal.css';

const REPORT_REASONS = [
  {
    id: 'spam',
    title: 'Spam or misleading',
    desc: 'Scams, deceptive practices, or repetitive unwanted content',
  },
  {
    id: 'hate',
    title: 'Hate speech or harassment',
    desc: 'Attacks on individuals or protected groups, cyberbullying',
  },
  {
    id: 'violent',
    title: 'Violent or repulsive content',
    desc: 'Graphic violence, gore, or incitement of dangerous acts',
  },
  {
    id: 'sexual',
    title: 'Sexual content or nudity',
    desc: 'Explicit imagery, sexual solicitation, or inappropriate themes',
  },
  {
    id: 'harmful',
    title: 'Harmful or dangerous acts',
    desc: 'Content encouraging self-harm, injury, or illegal substance abuse',
  },
  {
    id: 'copyright',
    title: 'Infringes my rights / Copyright',
    desc: 'Unauthorized use of copyrighted audio, visuals, or impersonation',
  },
];

export default function ReportModal({
  isOpen,
  onClose,
  targetType = 'video', // 'video' | 'comment'
  targetTitle = '',
  targetId = null,
}) {
  const { showToast } = useApp();
  const [selectedReason, setSelectedReason] = useState('spam');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate review dispatch
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);

      setTimeout(() => {
        setIsSuccess(false);
        onClose();
        showToast('Report submitted. Thank you for helping keep OnePlay safe.', 'success');
      }, 900);
    }, 700);
  };

  return (
    <div
      className="report-modal-overlay"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className="report-modal animate-fadeInUp"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
      >
        <div className="report-modal__header">
          <div className="report-modal__title-row">
            <div className="report-modal__icon-wrap">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h2 id="report-modal-title" className="report-modal__title">
                Report {targetType === 'comment' ? 'Comment' : 'Video'}
              </h2>
              {targetTitle && (
                <p className="report-modal__target-preview text-truncate">
                  "{targetTitle}"
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            className="report-modal__close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {isSuccess ? (
          <div className="report-modal__success animate-fadeIn">
            <CheckCircle2 size={48} className="report-modal__success-icon" />
            <h3>Report Received</h3>
            <p>Our safety moderation team will review this content according to OnePlay Community Guidelines.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="report-modal__form">
            <p className="report-modal__instructions">
              Please select the issue that best describes this {targetType}:
            </p>

            <div className="report-modal__reasons-list">
              {REPORT_REASONS.map((r) => {
                const isChecked = selectedReason === r.id;
                return (
                  <label
                    key={r.id}
                    className={`report-modal__reason-item ${
                      isChecked ? 'report-modal__reason-item--selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="report-reason"
                      value={r.id}
                      checked={isChecked}
                      onChange={() => setSelectedReason(r.id)}
                      className="report-modal__radio"
                    />
                    <div className="report-modal__reason-text">
                      <span className="report-modal__reason-title">{r.title}</span>
                      <span className="report-modal__reason-desc">{r.desc}</span>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="report-modal__details-wrap">
              <label htmlFor="report-details" className="report-modal__details-label">
                Additional information (optional)
              </label>
              <textarea
                id="report-details"
                className="report-modal__textarea"
                placeholder="Provide timestamps or specific details that will help our team review this..."
                value={additionalDetails}
                onChange={(e) => setAdditionalDetails(e.target.value)}
                rows={3}
                maxLength={400}
              />
              <span className="report-modal__char-count">
                {additionalDetails.length}/400
              </span>
            </div>

            <div className="report-modal__actions">
              <button
                type="button"
                className="report-modal__cancel-btn"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="report-modal__submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <span>Submit Report</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

