import { useState, useRef, useEffect } from 'react';
import { BellRing, Bell, BellOff, Check } from 'lucide-react';
import { useApp } from '../../../store/AppContext.jsx';
import './NotificationBellMenu.css';

export default function NotificationBellMenu({ channelName, className = '' }) {
  const { notificationPreferences = {}, setNotificationPreference } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Preference can be 'all' | 'personalized' | 'none', default to 'personalized'
  const currentPref = notificationPreferences[channelName] || 'personalized';

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const options = [
    {
      id: 'all',
      label: 'All',
      desc: 'All notifications will be sent',
      icon: BellRing,
    },
    {
      id: 'personalized',
      label: 'Personalized',
      desc: 'Notifications tailored to you',
      icon: Bell,
    },
    {
      id: 'none',
      label: 'None',
      desc: 'Turn off all notifications',
      icon: BellOff,
    },
  ];

  const CurrentIcon =
    currentPref === 'all'
      ? BellRing
      : currentPref === 'none'
      ? BellOff
      : Bell;

  const handleSelect = (prefId) => {
    setNotificationPreference(channelName, prefId);
    setIsOpen(false);
  };

  return (
    <div className={`notification-bell-container ${className}`} ref={menuRef}>
      <button
        type="button"
        className={`notification-bell-btn ${isOpen ? 'notification-bell-btn--active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title={`Notification settings: ${currentPref}`}
        aria-label={`Notification settings: ${currentPref}`}
        aria-expanded={isOpen}
      >
        <CurrentIcon size={18} className="notification-bell-icon" />
      </button>

      {isOpen && (
        <div className="notification-bell-dropdown animate-fadeIn" role="menu">
          <div className="notification-bell-dropdown__header">
            <span>Notification frequency</span>
          </div>
          <div className="notification-bell-options">
            {options.map((option) => {
              const Icon = option.icon;
              const isSelected = currentPref === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  className={`notification-bell-option ${
                    isSelected ? 'notification-bell-option--selected' : ''
                  }`}
                  onClick={() => handleSelect(option.id)}
                >
                  <div className="notification-bell-option__left">
                    <Icon size={18} className="notification-bell-option__icon" />
                    <div className="notification-bell-option__texts">
                      <span className="notification-bell-option__label">{option.label}</span>
                      <span className="notification-bell-option__desc">{option.desc}</span>
                    </div>
                  </div>
                  {isSelected && <Check size={16} className="notification-bell-option__check" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

