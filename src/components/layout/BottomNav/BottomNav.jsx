import { Home, Zap, Plus, PlaySquare, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../../store/AppContext.jsx';
import { useAuth } from '../../../features/auth/index.js';
import './BottomNav.css';

function BottomNav() {
  const { openUploadModal, currentUser } = useApp();
  const { user: authUser, isAuthenticated } = useAuth();

  return (
    <nav className="bottom-nav" aria-label="Mobile Navigation">
      <NavLink
        to="/"
        end
        className={({ isActive }) =>
          `bottom-nav__link ${isActive ? 'bottom-nav__link--active' : ''}`
        }
      >
        <Home size={22} />
        <span className="bottom-nav__label">Home</span>
      </NavLink>

      <NavLink
        to="/shorts"
        className={({ isActive }) =>
          `bottom-nav__link ${isActive ? 'bottom-nav__link--active' : ''}`
        }
      >
        <Zap size={22} />
        <span className="bottom-nav__label">Shorts</span>
      </NavLink>

      {/* Central Create / Upload Button */}
      <button
        type="button"
        className="bottom-nav__create-btn"
        onClick={openUploadModal}
        aria-label="Upload Video"
      >
        <div className="bottom-nav__create-circle">
          <Plus size={26} />
        </div>
      </button>

      <NavLink
        to="/subscriptions"
        className={({ isActive }) =>
          `bottom-nav__link ${isActive ? 'bottom-nav__link--active' : ''}`
        }
      >
        <PlaySquare size={22} />
        <span className="bottom-nav__label">Subscriptions</span>
      </NavLink>

      <NavLink
        to="/you"
        className={({ isActive }) =>
          `bottom-nav__link ${isActive ? 'bottom-nav__link--active' : ''}`
        }
      >
        {isAuthenticated && (currentUser?.avatar || authUser?.avatar) ? (
          <img
            src={currentUser?.avatar || authUser?.avatar}
            alt={currentUser?.name || authUser?.name || 'User'}
            className="bottom-nav__avatar"
          />
        ) : (
          <User size={22} />
        )}
        <span className="bottom-nav__label">You</span>
      </NavLink>
    </nav>
  );
}

export default BottomNav;
