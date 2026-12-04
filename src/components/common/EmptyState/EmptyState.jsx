import './EmptyState.css';

function EmptyState({ icon: Icon, title, message, actionText, onAction }) {
  return (
    <div className="op-empty-state">
      {Icon && <Icon size={48} className="op-empty-state__icon" />}
      <h3 className="op-empty-state__title">{title}</h3>
      {message && <p className="op-empty-state__message">{message}</p>}
      {actionText && onAction && (
        <button className="op-empty-state__action-btn" onClick={onAction}>
          {actionText}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
