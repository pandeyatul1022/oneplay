import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../../../store/AppContext.jsx';
import './Toast.css';

export default function Toast() {
  const { toast, hideToast } = useApp();

  if (!toast || !toast.message) return null;

  const icons = {
    success: <CheckCircle2 size={18} className="toast-icon" />,
    error: <AlertCircle size={18} className="toast-icon" />,
    info: <Info size={18} className="toast-icon" />,
  };

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className={`toast-item toast-item--${toast.type || 'info'}`}>
        {icons[toast.type] || icons.info}
        <span className="toast-text">{toast.message}</span>
        <button
          type="button"
          className="toast-close-btn"
          onClick={hideToast}
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

