import { CheckCheck, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../../store/AppContext.jsx';
import './NotificationsDropdown.css';

function NotificationsDropdown({ isOpen, onClose }) {
  const { notifications, markAllNotificationsRead } = useApp();

  if (!isOpen) return null;

  return (
    <>
      <div className="notifications-backdrop" onClick={onClose} />
      <div className="notifications-dropdown animate-fadeInUp">
        <div className="notifications-dropdown__header">
          <h3>Notifications</h3>
          <button
            className="notifications-mark-read-btn"
            onClick={markAllNotificationsRead}
            title="Mark all as read"
          >
            <CheckCheck size={16} />
            <span>Mark all read</span>
          </button>
        </div>

        <div className="notifications-dropdown__list">
          {notifications.length === 0 ? (
            <div className="notifications-dropdown__empty">
              <Bell size={32} opacity={0.4} />
              <p>Your notifications live here</p>
            </div>
          ) : (
            notifications.map((item) => (
              <Link
                key={item.id}
                to={item.link}
                className={`notification-item ${item.unread ? 'notification-item--unread' : ''}`}
                onClick={onClose}
              >
                <img src={item.avatar} alt="Notification" className="notification-item__avatar" />
                <div className="notification-item__content">
                  <h4 className="notification-item__title">{item.title}</h4>
                  <p className="notification-item__desc text-truncate">{item.desc}</p>
                  <span className="notification-item__time">{item.time}</span>
                </div>
                {item.unread && <span className="notification-item__dot" />}
              </Link>
            ))
          )}
        </div>
      </div>
    </>
  );
}

export default NotificationsDropdown;
