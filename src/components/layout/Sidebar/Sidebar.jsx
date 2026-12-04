import {
  Home,
  Flame,
  Zap,
  PlaySquare,
  Clock,
  ThumbsUp,
  ListVideo,
  History,
  Radio,
  Video,
  ArrowDownToLine
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../../store/AppContext.jsx';
import './Sidebar.css';

const menuItems = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: Zap, label: 'Shorts', path: '/shorts' },
  { icon: Flame, label: 'Trending', path: '/trending' },
  { icon: Radio, label: 'Live Stream', path: '/live' },
  { icon: PlaySquare, label: 'Subscriptions', path: '/subscriptions' },
];

const libraryItems = [
  { icon: History, label: 'History', path: '/history' },
  { icon: ListVideo, label: 'Playlists', path: '/playlists' },
  { icon: ArrowDownToLine, label: 'Downloads', path: '/downloads' },
  { icon: ThumbsUp, label: 'Liked Videos', path: '/liked' },
  { icon: Clock, label: 'Watch Later', path: '/watch-later' },
  { icon: Video, label: 'Creator Studio', path: '/studio' },
];

function Sidebar({ isWatchPage = false }) {
  const { isSidebarOpen, closeSidebar } = useApp();

  const handleLinkClick = () => {
    if (isWatchPage || window.innerWidth <= 1024) {
      closeSidebar();
    }
  };

  return (
    <>
      {isSidebarOpen && (isWatchPage || window.innerWidth <= 768) && (
        <div
          className="sidebar-backdrop"
          onClick={closeSidebar}
          aria-label="Close menu backdrop"
        />
      )}

      <aside
        className={`sidebar ${
          isWatchPage
            ? `sidebar--drawer ${isSidebarOpen ? 'sidebar--drawer-open' : ''}`
            : isSidebarOpen
            ? 'sidebar--open'
            : 'sidebar--collapsed'
        }`}
      >
        <nav className="sidebar__nav">
          <div className="sidebar__section">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={handleLinkClick}
                className={({ isActive }) =>
                  `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                }
              >
                <item.icon size={20} className="sidebar__icon" />
                <span className="sidebar__label">{item.label}</span>
              </NavLink>
            ))}
          </div>

          <div className="sidebar__divider" />

          <div className="sidebar__section">
            <h3 className="sidebar__heading">Library & Studio</h3>
            {libraryItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={handleLinkClick}
                className={({ isActive }) =>
                  `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                }
              >
                <item.icon size={20} className="sidebar__icon" />
                <span className="sidebar__label">{item.label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
