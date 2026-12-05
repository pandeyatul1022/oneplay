import { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  Upload,
  Bell,
  Menu,
  Moon,
  Sun,
  Mic,
  ArrowLeft,
  X,
  CircleUser,
  History,
  TrendingUp,
  User,
  Video,
  ListVideo,
  LogOut,
  ArrowUpLeft,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../../store/AppContext.jsx';
import { UploadModal } from '../../../features/upload/index.js';
import { SignInModal, useAuth } from '../../../features/auth/index.js';
import NotificationsDropdown from './NotificationsDropdown.jsx';
import VoiceSearchModal from './VoiceSearchModal.jsx';
import {
  getSearchSuggestions,
  getHighlightedSegments,
} from '../../../services/searchSuggestions.js';
import oneplayWordmark from '../../../assets/images/oneplay_wordmark.png';
import './Navbar.css';

function Navbar() {
  const {
    toggleSidebar,
    theme,
    toggleTheme,
    notifications = [],
    searchHistory = [],
    addSearchQuery,
    removeSearchQuery,
    clearSearchHistory,
    userVideos = [],
    currentUser,
    showToast,
  } = useApp();
  const { user: authUser, isAuthenticated, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  const searchWrapperRef = useRef(null);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();

  const unreadNotificationsCount = isAuthenticated
    ? notifications.filter((n) => n.unread).length
    : 0;

  // Real-Time Intelligent Search Autocomplete Predictions (instant on every keystroke)
  const suggestions = useMemo(() => {
    return getSearchSuggestions(searchQuery, {
      searchHistory,
      userVideos,
      limit: 8,
    });
  }, [searchQuery, searchHistory, userVideos]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target)) {
        setIsSearchDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const queryToSearch =
      activeSuggestionIndex >= 0 && suggestions[activeSuggestionIndex]
        ? suggestions[activeSuggestionIndex].text
        : searchQuery.trim();

    if (queryToSearch) {
      addSearchQuery(queryToSearch);
      navigate(`/search?q=${encodeURIComponent(queryToSearch)}`);
      setIsMobileSearchOpen(false);
      setIsSearchDropdownOpen(false);
      setActiveSuggestionIndex(-1);
    }
  };

  const handleKeyDown = (e) => {
    if (!isSearchDropdownOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIndex((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else if (e.key === 'Escape') {
      setIsSearchDropdownOpen(false);
      setActiveSuggestionIndex(-1);
    }
  };

  const handleSelectHistory = (query) => {
    setSearchQuery(query);
    addSearchQuery(query);
    navigate(`/search?q=${encodeURIComponent(query)}`);
    setIsMobileSearchOpen(false);
    setIsSearchDropdownOpen(false);
    setActiveSuggestionIndex(-1);
  };

  const handleFillSearch = (query) => {
    setSearchQuery(query);
    setActiveSuggestionIndex(-1);
  };

  const handleVoiceSearch = (query) => {
    if (!query || !query.trim()) return;
    setSearchQuery(query.trim());
    addSearchQuery(query.trim());
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    setIsMobileSearchOpen(false);
    setIsSearchDropdownOpen(false);
    setActiveSuggestionIndex(-1);
  };

  const handleSignOut = () => {
    logout();
    setIsUserMenuOpen(false);
    showToast('Signed out successfully', 'info');
  };

  const renderSearchDropdown = (isMobile = false) => {
    if (!isSearchDropdownOpen || suggestions.length === 0) return null;

    const hasQuery = searchQuery.trim().length > 0;

    return (
      <div
        className={`navbar__search-dropdown animate-fadeIn ${
          isMobile ? 'navbar__search-dropdown--mobile' : ''
        }`}
      >
        <div className="navbar__search-dropdown-header">
          <span>{hasQuery ? 'Suggestions' : 'Recent Searches'}</span>
          {!hasQuery && searchHistory.length > 0 && (
            <button
              type="button"
              className="navbar__search-clear-all"
              onClick={clearSearchHistory}
            >
              Clear all
            </button>
          )}
        </div>

        {suggestions.map((item, idx) => {
          const isActive = activeSuggestionIndex === idx;
          const isHistory = item.type === 'history';
          const isChannel = item.type === 'channel';
          const isCategory = item.type === 'category';

          return (
            <div
              key={`sug_${idx}_${item.text}`}
              className={`navbar__search-dropdown-item ${
                isActive ? 'navbar__search-dropdown-item--active' : ''
              }`}
              onClick={() => handleSelectHistory(item.text)}
            >
              <div className="navbar__search-dropdown-left">
                {isHistory && (
                  <History size={16} className="navbar__search-dropdown-icon" />
                )}
                {isChannel &&
                  (item.channel?.avatar ? (
                    <img
                      src={item.channel.avatar}
                      alt=""
                      className="navbar__search-dropdown-avatar"
                    />
                  ) : (
                    <User size={16} className="navbar__search-dropdown-icon" />
                  ))}
                {isCategory && (
                  <TrendingUp size={16} className="navbar__search-dropdown-icon" />
                )}
                {!isHistory && !isChannel && !isCategory && (
                  <Search size={16} className="navbar__search-dropdown-icon" />
                )}

                <div className="navbar__search-dropdown-text">
                  <span className="navbar__search-dropdown-query">
                    {hasQuery
                      ? getHighlightedSegments(item.text, searchQuery).map(
                          (seg, sIdx) =>
                            seg.isMatch ? (
                              <strong key={sIdx} className="navbar__search-highlight">
                                {seg.text}
                              </strong>
                            ) : (
                              <span key={sIdx}>{seg.text}</span>
                            )
                        )
                      : item.text}
                  </span>

                  {isChannel && (
                    <span className="navbar__search-type-badge">Channel</span>
                  )}
                  {isCategory && (
                    <span className="navbar__search-type-badge">Topic</span>
                  )}
                </div>
              </div>

              <div className="navbar__search-dropdown-right">
                {isHistory ? (
                  <button
                    type="button"
                    className="navbar__search-dropdown-delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSearchQuery(item.text);
                    }}
                    title="Remove from history"
                    aria-label="Remove search"
                  >
                    <X size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="navbar__search-fill-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFillSearch(item.text);
                    }}
                    title="Insert into search bar"
                    aria-label="Insert"
                  >
                    <ArrowUpLeft size={16} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <nav className="navbar">
        {/* Full-width Mobile Search Mode */}
        {isMobileSearchOpen ? (
          <div className="navbar__mobile-search-bar animate-fadeIn" ref={searchWrapperRef}>
            <div className="navbar__mobile-search-top">
              <button
                type="button"
                className="navbar__icon-btn navbar__mobile-back-btn"
                onClick={() => {
                  setIsMobileSearchOpen(false);
                  setIsSearchDropdownOpen(false);
                }}
                aria-label="Back"
              >
                <ArrowLeft size={20} />
              </button>

              <form className="navbar__search navbar__search--mobile" onSubmit={handleSearch}>
                <input
                  type="text"
                  autoFocus
                  className="navbar__search-input"
                  placeholder="Search OnePlay..."
                  value={searchQuery}
                  onFocus={() => setIsSearchDropdownOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchDropdownOpen(true);
                  }}
                  onKeyDown={handleKeyDown}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="navbar__search-clear-btn"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveSuggestionIndex(-1);
                    }}
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
                <button type="submit" className="navbar__search-btn" aria-label="Search">
                  <Search size={18} />
                </button>
              </form>

              <button
                type="button"
                className="navbar__voice-btn"
                onClick={() => setIsVoiceModalOpen(true)}
                title="Search with your voice"
                aria-label="Voice search"
              >
                <Mic size={18} />
              </button>
            </div>

            {/* Mobile Dropdown */}
            {renderSearchDropdown(true)}
          </div>
        ) : (
          /* Normal Navbar Layout */
          <>
            <div className="navbar__left">
              <button className="navbar__menu-btn" onClick={toggleSidebar} aria-label="Toggle sidebar">
                <Menu size={22} />
              </button>
              <Link to="/" className="navbar__brand">
                <img src={oneplayWordmark} alt="OnePlay" className="navbar__logo" />
              </Link>
            </div>

            {/* Desktop / Tablet Center Search (hidden on mobile ≤680px) */}
            <div className="navbar__center">
              <div className="navbar__search-wrapper" ref={searchWrapperRef}>
                <form className="navbar__search" onSubmit={handleSearch}>
                  <input
                    type="text"
                    className="navbar__search-input"
                    placeholder="Search OnePlay..."
                    value={searchQuery}
                    onFocus={() => setIsSearchDropdownOpen(true)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="navbar__search-clear-btn"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveSuggestionIndex(-1);
                      }}
                      aria-label="Clear search"
                      style={{ marginRight: 6 }}
                    >
                      <X size={16} />
                    </button>
                  )}
                  <button type="submit" className="navbar__search-btn" aria-label="Search">
                    <Search size={20} />
                  </button>
                </form>

                {/* Search History & Real-Time Intelligent Autocomplete Dropdown */}
                {renderSearchDropdown(false)}
              </div>

              {/* Voice button placed on right of search bar like YouTube */}
              <button
                type="button"
                className="navbar__voice-btn"
                onClick={() => setIsVoiceModalOpen(true)}
                title="Search with your voice"
                aria-label="Voice search"
              >
                <Mic size={18} />
              </button>
            </div>

            <div className="navbar__right">
              {/* Mobile Search Toggle Icon (only visible on ≤680px) */}
              <button
                type="button"
                className="navbar__icon-btn navbar__mobile-search-trigger"
                onClick={() => setIsMobileSearchOpen(true)}
                aria-label="Open search"
                title="Search"
              >
                <Search size={20} />
              </button>

              {/* Create Button (desktop & tablet) */}
              <button
                className="navbar__upload-btn"
                onClick={() => setIsUploadOpen(true)}
                aria-label="Upload video"
              >
                <Upload size={18} />
                <span className="navbar__upload-label">Create</span>
              </button>

              {/* Theme Toggle */}
              <button className="navbar__icon-btn" onClick={toggleTheme} aria-label="Toggle theme" title="Toggle theme">
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              {/* Notifications */}
              <div className="navbar__icon-wrapper">
                <button
                  className="navbar__icon-btn"
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  aria-label="Notifications"
                  title="Notifications"
                >
                  <Bell size={20} />
                  {unreadNotificationsCount > 0 && (
                    <span className="navbar__badge">{unreadNotificationsCount}</span>
                  )}
                </button>
                <NotificationsDropdown
                  isOpen={isNotificationsOpen}
                  onClose={() => setIsNotificationsOpen(false)}
                />
              </div>

              {/* Sign In / User Avatar Menu */}
              {isAuthenticated ? (
                <div className="navbar__user-menu" ref={userMenuRef}>
                  <button
                    type="button"
                    className={`navbar__avatar-btn ${isUserMenuOpen ? 'navbar__avatar-btn--active' : ''}`}
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    aria-label="User account menu"
                    title={`Signed in as ${currentUser?.name || authUser?.name}`}
                  >
                    <img
                      src={currentUser?.avatar || authUser?.avatar}
                      alt={currentUser?.name || 'User'}
                      className="navbar__avatar-img"
                    />
                  </button>

                  {isUserMenuOpen && (
                    <div className="navbar__user-dropdown animate-fadeIn">
                      <div className="navbar__user-dropdown-header">
                        <img
                          src={currentUser?.avatar || authUser?.avatar}
                          alt={currentUser?.name || 'User'}
                          className="navbar__user-dropdown-avatar"
                        />
                        <div className="navbar__user-dropdown-info">
                          <span className="navbar__user-dropdown-name text-truncate">
                            {currentUser?.name || authUser?.name}
                          </span>
                          <span className="navbar__user-dropdown-handle text-truncate">
                            {currentUser?.handle || authUser?.email}
                          </span>
                        </div>
                      </div>

                      <div className="navbar__user-dropdown-divider" />

                      <Link
                        to={`/channel/${currentUser?.id || 'my-channel'}`}
                        className="navbar__user-dropdown-item"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <User size={18} />
                        <span>Your channel</span>
                      </Link>

                      <Link
                        to="/studio"
                        className="navbar__user-dropdown-item"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Video size={18} />
                        <span>OnePlay Studio</span>
                      </Link>

                      <Link
                        to="/playlists"
                        className="navbar__user-dropdown-item"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <ListVideo size={18} />
                        <span>Your playlists</span>
                      </Link>

                      <div className="navbar__user-dropdown-divider" />

                      <button
                        type="button"
                        className="navbar__user-dropdown-item navbar__user-dropdown-item--signout"
                        onClick={handleSignOut}
                      >
                        <LogOut size={18} />
                        <span>Sign out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  className="navbar__signin-btn"
                  onClick={() => setIsSignInOpen(true)}
                  aria-label="Sign in"
                  title="Sign in"
                >
                  <CircleUser size={18} />
                  <span>Sign in</span>
                </button>
              )}
            </div>
          </>
        )}
      </nav>

      {/* YouTube Style Voice Search Modal */}
      <VoiceSearchModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onSearch={handleVoiceSearch}
      />

      {/* Video Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={(newVid) => {
          navigate(`/watch/${newVid.id}`);
        }}
      />

      {/* Sign In Modal */}
      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
      />
    </>
  );
}

export default Navbar;
