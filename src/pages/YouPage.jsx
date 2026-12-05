import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  History,
  ListVideo,
  Clock,
  ThumbsUp,
  Video,
  Users,
  LogOut,
  ChevronRight,
  LogIn,
} from 'lucide-react';
import { useApp } from '../store/AppContext.jsx';
import { SignInModal, useAuth } from '../features/auth/index.js';
import './YouPage.css';

function YouPage() {
  const { currentUser, watchHistory, watchLater, likedVideos } = useApp();
  const { user: authUser, isAuthenticated, logout } = useAuth();
  const [isSignInOpen, setIsSignInOpen] = useState(false);

  const displayName = currentUser?.name || authUser?.name || 'Guest';
  const displayHandle = currentUser?.handle || authUser?.email || '';
  const displayAvatar = currentUser?.avatar || authUser?.avatar || '';

  return (
    <div className="you-page">
      {isAuthenticated ? (
        <section className="you-page__profile">
          <div className="you-page__profile-top">
            {displayAvatar ? (
              <img
                src={displayAvatar}
                alt={displayName}
                className="you-page__avatar"
              />
            ) : (
              <div className="you-page__avatar you-page__avatar--placeholder">
                <User size={32} />
              </div>
            )}

            <div className="you-page__identity">
              <h1 className="you-page__name text-truncate">{displayName}</h1>
              {displayHandle && (
                <p className="you-page__handle text-truncate">{displayHandle}</p>
              )}
              <Link
                to={`/channel/${currentUser?.id || 'my-channel'}`}
                className="you-page__view-channel"
              >
                View channel <ChevronRight size={14} />
              </Link>
            </div>
          </div>

          <div className="you-page__account-actions">
            <button
              type="button"
              className="you-page__action-pill"
              onClick={() => setIsSignInOpen(true)}
            >
              <Users size={16} />
              <span>Switch account</span>
            </button>
            <button
              type="button"
              className="you-page__action-pill you-page__action-pill--danger"
              onClick={logout}
            >
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="you-page__guest">
          <div className="you-page__guest-icon">
            <User size={36} />
          </div>
          <h1 className="you-page__guest-title">You&apos;re not signed in</h1>
          <p className="you-page__guest-subtitle">
            Sign in to access your channel, history, playlists, and liked videos.
          </p>
          <button
            type="button"
            className="you-page__signin-btn"
            onClick={() => setIsSignInOpen(true)}
          >
            <LogIn size={18} />
            <span>Sign in</span>
          </button>
        </section>
      )}

      <section className="you-page__menu">
        <Link to="/history" className="you-page__menu-item">
          <div className="you-page__menu-left">
            <History size={20} />
            <span>History</span>
          </div>
          <div className="you-page__menu-right">
            {watchHistory?.length > 0 && (
              <span className="you-page__count">{watchHistory.length}</span>
            )}
            <ChevronRight size={18} />
          </div>
        </Link>

        <Link to="/playlists" className="you-page__menu-item">
          <div className="you-page__menu-left">
            <ListVideo size={20} />
            <span>Playlists</span>
          </div>
          <ChevronRight size={18} />
        </Link>

        <Link to="/watch-later" className="you-page__menu-item">
          <div className="you-page__menu-left">
            <Clock size={20} />
            <span>Watch later</span>
          </div>
          <div className="you-page__menu-right">
            {watchLater?.length > 0 && (
              <span className="you-page__count">{watchLater.length}</span>
            )}
            <ChevronRight size={18} />
          </div>
        </Link>

        <Link to="/liked" className="you-page__menu-item">
          <div className="you-page__menu-left">
            <ThumbsUp size={20} />
            <span>Liked videos</span>
          </div>
          <div className="you-page__menu-right">
            {likedVideos?.length > 0 && (
              <span className="you-page__count">{likedVideos.length}</span>
            )}
            <ChevronRight size={18} />
          </div>
        </Link>

        {isAuthenticated && (
          <Link to="/studio" className="you-page__menu-item">
            <div className="you-page__menu-left">
              <Video size={20} />
              <span>OnePlay Studio</span>
            </div>
            <ChevronRight size={18} />
          </Link>
        )}
      </section>

      <SignInModal isOpen={isSignInOpen} onClose={() => setIsSignInOpen(false)} />
    </div>
  );
}

export default YouPage;
