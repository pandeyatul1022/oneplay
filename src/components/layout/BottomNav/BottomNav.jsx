import { useState } from 'react';
import { Home, Zap, Plus, PlaySquare, User, Video, ListVideo, Users, LogOut } from 'lucide-react';
import { NavLink, Link } from 'react-router-dom';
import { useApp } from '../../../store/AppContext.jsx';
import { SignInModal, useAuth } from '../../../features/auth/index.js';
import './BottomNav.css';

function BottomNav() {
  const { openUploadModal, currentUser } = useApp();
  const { user: authUser, isAuthenticated, logout } = useAuth();
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);

  const handleYouClick = () => {
    if (isAuthenticated) {
      setIsAccountMenuOpen((prev) => !prev);
    } else {
      setIsSignInOpen(true);
    }
  };

  const handleSwitchAccount = () => {
    setIsAccountMenuOpen(false);
    setIsSignInOpen(true);
  };

  const handleSignOut = () => {
    setIsAccountMenuOpen(false);
    logout();
  };

  return (
    <>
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

      <button
        type="button"
        className="bottom-nav__link"
        onClick={handleYouClick}
        aria-label={isAuthenticated ? 'Account menu' : 'Sign in'}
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
      </button>
      </nav>

      {isAuthenticated && isAccountMenuOpen && (
        <>
          <div
            className="bottom-nav__account-backdrop"
            onClick={() => setIsAccountMenuOpen(false)}
          />
          <div className="bottom-nav__account-menu animate-fadeInUp">
            <div className="bottom-nav__account-header">
              <img
                src={currentUser?.avatar || authUser?.avatar}
                alt={currentUser?.name || authUser?.name || 'User'}
                className="bottom-nav__account-avatar"
              />
              <div className="bottom-nav__account-info">
                <span className="bottom-nav__account-name text-truncate">
                  {currentUser?.name || authUser?.name}
                </span>
                <span className="bottom-nav__account-handle text-truncate">
                  {currentUser?.handle || authUser?.email}
                </span>
              </div>
            </div>

            <div className="bottom-nav__account-divider" />

            <Link
              to={`/channel/${currentUser?.id || 'my-channel'}`}
              className="bottom-nav__account-item"
              onClick={() => setIsAccountMenuOpen(false)}
            >
              <User size={18} />
              <span>Your channel</span>
            </Link>

            <Link
              to="/studio"
              className="bottom-nav__account-item"
              onClick={() => setIsAccountMenuOpen(false)}
            >
              <Video size={18} />
              <span>OnePlay Studio</span>
            </Link>

            <Link
              to="/playlists"
              className="bottom-nav__account-item"
              onClick={() => setIsAccountMenuOpen(false)}
            >
              <ListVideo size={18} />
              <span>Your playlists</span>
            </Link>

            <div className="bottom-nav__account-divider" />

            <button
              type="button"
              className="bottom-nav__account-item"
              onClick={handleSwitchAccount}
            >
              <Users size={18} />
              <span>Switch account</span>
            </button>

            <button
              type="button"
              className="bottom-nav__account-item bottom-nav__account-item--signout"
              onClick={handleSignOut}
            >
              <LogOut size={18} />
              <span>Sign out</span>
            </button>
          </div>
        </>
      )}

      <SignInModal isOpen={isSignInOpen} onClose={() => setIsSignInOpen(false)} />
    </>
  );
}

export default BottomNav;
