import { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import { mockVideos } from '../services/mockData.js';
import { deleteVideoFile } from '../services/videoStorage.js';
import { useAuth } from '../features/auth/index.js';
import {
  safeParseJSON,
  safeSetJSON,
  safeRemoveItem,
  isArray,
  isObject,
  isStringArray,
  isVideoArray,
  isPlaylistArray,
} from '../utils/storage.js';

const defaultPlaylists = [
  {
    id: 'pl_favorites',
    name: 'My Favorites',
    description: 'Top picks and favorite tracks',
    privacy: 'public',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date().toISOString(),
    videos: [mockVideos[0], mockVideos[2]],
  },
  {
    id: 'pl_coding',
    name: 'React & AI Mastery',
    description: 'Curated tutorials on modern engineering',
    privacy: 'public',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date().toISOString(),
    videos: [mockVideos[0], mockVideos[3]],
  },
];

const savedUserVideos = safeParseJSON('oneplay_user_videos', [], isVideoArray);

const initialNotifications = [
  {
    id: 'n1',
    title: 'TechCraft Studio uploaded a new video',
    desc: 'React 19 Complete Architecture Guide is now live!',
    time: '15m ago',
    unread: true,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    link: '/watch/v6'
  },
  {
    id: 'n2',
    title: 'Apex Gaming started streaming',
    desc: 'Cyberpunk 2077 Night City Walkthrough',
    time: '2h ago',
    unread: true,
    avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=100&auto=format&fit=crop&q=80',
    link: '/watch/v2'
  },
  {
    id: 'n3',
    title: 'CinemaScope Studios premiered a trailer',
    desc: 'Interstellar Odyssey 4K HDR Official Trailer',
    time: '1d ago',
    unread: false,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    link: '/watch/v5'
  }
];

let savedTheme = 'dark';
try {
  const storedTheme = typeof window !== 'undefined' ? localStorage.getItem('oneplay_theme') : null;
  if (storedTheme === 'light' || storedTheme === 'dark') {
    savedTheme = storedTheme;
  }
} catch (error) {
  console.warn('Unable to read theme from localStorage, using dark theme:', error);
}

const initialState = {
  isSidebarOpen: true,
  currentUser: {
    id: 'my-channel',
    name: 'Atul Sharma',
    handle: '@atulsharma',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
    bio: 'Building next-gen streaming apps on OnePlay.',
    subscribers: 1250,
    totalViews: 45800,
  },
  activeVideo: null,
  theme: savedTheme,
  miniplayerVideo: null,
  isMiniplayerOpen: false,
  isMiniplayerPlaying: true,
  notifications: initialNotifications,
  savedVideos: safeParseJSON('oneplay_saved_videos', [], isVideoArray),
  likedVideos: safeParseJSON('oneplay_liked_videos', [], isVideoArray),
  watchHistory: safeParseJSON('oneplay_watch_history', [], isVideoArray),
  playlists: safeParseJSON('oneplay_custom_playlists', defaultPlaylists, isPlaylistArray),
  subscribedChannels: safeParseJSON('oneplay_subscriptions', ['TechCraft Studio', 'Apex Gaming'], isStringArray),
  notificationPreferences: safeParseJSON('oneplay_notification_preferences', {
    'TechCraft Studio': 'all',
    'Apex Gaming': 'personalized',
  }, isObject),
  searchHistory: safeParseJSON('oneplay_search_history', [
    'React 19 Complete Guide',
    'Cyberpunk 2077 4K',
    'Lo-Fi Beats Deep Focus',
    'Interstellar Trailer',
  ], isStringArray),
  userVideos: savedUserVideos.map((video) => ({ ...video, isUserUploaded: true })),
  mockVideos,
  sessionQueue: safeParseJSON('oneplay_queue', [], isVideoArray),
  isQueueDrawerOpen: false,
  isUploadOpen: false,
  isShortcutsOpen: false,
  toast: null,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_SIDEBAR':
      return { ...state, isSidebarOpen: !state.isSidebarOpen };
    case 'CLOSE_SIDEBAR':
      return { ...state, isSidebarOpen: false };
    case 'OPEN_SIDEBAR':
      return { ...state, isSidebarOpen: true };
    case 'OPEN_UPLOAD':
      return { ...state, isUploadOpen: true };
    case 'CLOSE_UPLOAD':
      return { ...state, isUploadOpen: false };
    case 'OPEN_SHORTCUTS':
      return { ...state, isShortcutsOpen: true };
    case 'CLOSE_SHORTCUTS':
      return { ...state, isShortcutsOpen: false };
    case 'SET_USER':
      return { ...state, currentUser: action.payload };
    case 'UPDATE_CHANNEL_PROFILE': {
      const updatedUser = { ...state.currentUser, ...action.payload };
      if (updatedUser.id) {
        safeSetJSON(`oneplay_channel_profile_${updatedUser.id}`, updatedUser);
      }
      return {
        ...state,
        currentUser: updatedUser,
      };
    }
    case 'SET_ACTIVE_VIDEO':
      return { ...state, activeVideo: action.payload };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
    case 'OPEN_MINIPLAYER':
      return {
        ...state,
        miniplayerVideo: action.payload,
        isMiniplayerOpen: true,
        isMiniplayerPlaying: true
      };
    case 'CLOSE_MINIPLAYER':
      return { ...state, isMiniplayerOpen: false, miniplayerVideo: null };
    case 'TOGGLE_MINIPLAYER_PLAY':
      return { ...state, isMiniplayerPlaying: !state.isMiniplayerPlaying };

    case 'TOGGLE_SAVE_VIDEO': {
      const exists = state.savedVideos.some((v) => v.id === action.payload.id);
      const updated = exists
        ? state.savedVideos.filter((v) => v.id !== action.payload.id)
        : [action.payload, ...state.savedVideos];
      safeSetJSON('oneplay_saved_videos', updated);
      return { ...state, savedVideos: updated };
    }

    case 'CREATE_PLAYLIST': {
      const { name, description = '', privacy = 'public', video = null } = action.payload;
      const newPlaylist = {
        id: `pl_${Date.now()}`,
        name: name.trim(),
        description: description.trim(),
        privacy,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        videos: video ? [video] : [],
      };
      const updated = [newPlaylist, ...state.playlists];
      safeSetJSON('oneplay_custom_playlists', updated);
      return { ...state, playlists: updated };
    }

    case 'DELETE_PLAYLIST': {
      const updated = state.playlists.filter((p) => p.id !== action.payload);
      safeSetJSON('oneplay_custom_playlists', updated);
      return { ...state, playlists: updated };
    }

    case 'ADD_TO_PLAYLIST': {
      const { playlistId, video } = action.payload;
      const updated = state.playlists.map((p) => {
        if (p.id !== playlistId) return p;
        if (p.videos.some((v) => v.id === video.id)) return p;
        return {
          ...p,
          updatedAt: new Date().toISOString(),
          videos: [video, ...p.videos],
        };
      });
      safeSetJSON('oneplay_custom_playlists', updated);
      return { ...state, playlists: updated };
    }

    case 'REMOVE_FROM_PLAYLIST': {
      const { playlistId, videoId } = action.payload;
      const updated = state.playlists.map((p) => {
        if (p.id !== playlistId) return p;
        return {
          ...p,
          updatedAt: new Date().toISOString(),
          videos: p.videos.filter((v) => v.id !== videoId),
        };
      });
      safeSetJSON('oneplay_custom_playlists', updated);
      return { ...state, playlists: updated };
    }

    case 'TOGGLE_IN_PLAYLIST': {
      const { playlistId, video } = action.payload;
      const target = state.playlists.find((p) => p.id === playlistId);
      if (!target) return state;
      const exists = target.videos.some((v) => v.id === video.id);
      const updated = state.playlists.map((p) => {
        if (p.id !== playlistId) return p;
        return {
          ...p,
          updatedAt: new Date().toISOString(),
          videos: exists ? p.videos.filter((v) => v.id !== video.id) : [video, ...p.videos],
        };
      });
      safeSetJSON('oneplay_custom_playlists', updated);
      return { ...state, playlists: updated };
    }

    case 'TOGGLE_LIKE_VIDEO': {
      const exists = state.likedVideos.some((v) => v.id === action.payload.id);
      const updated = exists
        ? state.likedVideos.filter((v) => v.id !== action.payload.id)
        : [action.payload, ...state.likedVideos];
      safeSetJSON('oneplay_liked_videos', updated);
      return { ...state, likedVideos: updated };
    }

    case 'UPDATE_WATCH_HISTORY': {
      const { video, currentTime, duration } = action.payload;
      if (!video || !duration) return state;

      const filtered = state.watchHistory.filter((item) => item.id !== video.id);
      const entry = {
        ...video,
        currentTime: Math.round(currentTime),
        duration: Math.round(duration),
        progressPercent: Math.min(100, Math.round((currentTime / duration) * 100)),
        lastWatched: new Date().toISOString(),
      };
      const updated = [entry, ...filtered].slice(0, 50); // Keep latest 50
      safeSetJSON('oneplay_watch_history', updated);
      return { ...state, watchHistory: updated };
    }

    case 'REMOVE_FROM_HISTORY': {
      const updated = state.watchHistory.filter((item) => item.id !== action.payload);
      safeSetJSON('oneplay_watch_history', updated);
      return { ...state, watchHistory: updated };
    }

    case 'CLEAR_WATCH_HISTORY': {
      safeRemoveItem('oneplay_watch_history');
      return { ...state, watchHistory: [] };
    }

    case 'TOGGLE_SUBSCRIBE': {
      const channelName = action.payload;
      const exists = state.subscribedChannels.includes(channelName);
      const updated = exists
        ? state.subscribedChannels.filter((c) => c !== channelName)
        : [...state.subscribedChannels, channelName];
      safeSetJSON('oneplay_subscriptions', updated);

      let updatedPrefs = state.notificationPreferences;
      if (!exists && !state.notificationPreferences[channelName]) {
        updatedPrefs = { ...state.notificationPreferences, [channelName]: 'personalized' };
        safeSetJSON('oneplay_notification_preferences', updatedPrefs);
      }
      return {
        ...state,
        subscribedChannels: updated,
        notificationPreferences: updatedPrefs,
      };
    }

    case 'SET_NOTIFICATION_PREFERENCE': {
      const { channelName, preference } = action.payload;
      const updated = {
        ...state.notificationPreferences,
        [channelName]: preference,
      };
      safeSetJSON('oneplay_notification_preferences', updated);
      return { ...state, notificationPreferences: updated };
    }

    case 'ADD_SEARCH_QUERY': {
      const query = action.payload.trim();
      if (!query) return state;
      const filtered = state.searchHistory.filter((q) => q.toLowerCase() !== query.toLowerCase());
      const updated = [query, ...filtered].slice(0, 10);
      safeSetJSON('oneplay_search_history', updated);
      return { ...state, searchHistory: updated };
    }

    case 'REMOVE_SEARCH_QUERY': {
      const updated = state.searchHistory.filter((q) => q !== action.payload);
      safeSetJSON('oneplay_search_history', updated);
      return { ...state, searchHistory: updated };
    }

    case 'CLEAR_SEARCH_HISTORY': {
      safeRemoveItem('oneplay_search_history');
      return { ...state, searchHistory: [] };
    }

    case 'ADD_TO_QUEUE': {
      const video = action.payload;
      if (!video) return state;
      const exists = state.sessionQueue.some((v) => v.id === video.id);
      const updated = exists ? state.sessionQueue : [...state.sessionQueue, video];
      safeSetJSON('oneplay_queue', updated);
      return { ...state, sessionQueue: updated };
    }

    case 'REMOVE_FROM_QUEUE': {
      const updated = state.sessionQueue.filter((v) => v.id !== action.payload);
      safeSetJSON('oneplay_queue', updated);
      return { ...state, sessionQueue: updated };
    }

    case 'CLEAR_QUEUE': {
      safeRemoveItem('oneplay_queue');
      return { ...state, sessionQueue: [], isQueueDrawerOpen: false };
    }

    case 'TOGGLE_QUEUE_DRAWER':
      return { ...state, isQueueDrawerOpen: !state.isQueueDrawerOpen };

    case 'SET_QUEUE_DRAWER_OPEN':
      return { ...state, isQueueDrawerOpen: Boolean(action.payload) };

    case 'SET_TOAST':
      return { ...state, toast: action.payload };

    case 'MARK_ALL_NOTIFICATIONS_READ': {
      const updated = state.notifications.map((n) => ({ ...n, unread: false }));
      return { ...state, notifications: updated };
    }
    case 'ADD_USER_VIDEO': {
      const uploaded = [
        action.payload,
        ...state.userVideos.filter((v) => v.isUserUploaded),
      ];
      safeSetJSON('oneplay_user_videos', uploaded);
      return {
        ...state,
        userVideos: uploaded,
      };
    }
    case 'DELETE_USER_VIDEO': {
      const remainingUploads = state.userVideos.filter(
        (v) => v.isUserUploaded && v.id !== action.payload
      );
      safeSetJSON('oneplay_user_videos', remainingUploads);
      return {
        ...state,
        userVideos: remainingUploads,
      };
    }
    case 'UPDATE_USER_VIDEO': {
      const updatedUploads = state.userVideos.map((v) =>
        v.id === action.payload.id ? { ...v, ...action.payload } : v
      );
      safeSetJSON(
        'oneplay_user_videos',
        updatedUploads.filter((video) => video.isUserUploaded)
      );
      return { ...state, userVideos: updatedUploads };
    }
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const toastTimeoutRef = useRef(null);
  const { user: authUser } = useAuth();

  // Sync authenticated user with AppContext's currentUser & channel profile
  useEffect(() => {
    if (authUser) {
      const savedProfile = safeParseJSON(`oneplay_channel_profile_${authUser.id}`, null);
      const syncedUser = {
        id: authUser.id,
        name: savedProfile?.name || authUser.name || 'User',
        email: authUser.email,
        handle:
          savedProfile?.handle ||
          authUser.handle ||
          `@${(authUser.name || 'user').toLowerCase().replace(/\s+/g, '')}`,
        avatar:
          savedProfile?.avatar ||
          authUser.avatar ||
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
        banner:
          savedProfile?.banner ||
          authUser.banner ||
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
        bio: savedProfile?.bio || authUser.bio || 'Building next-gen streaming apps on OnePlay.',
        subscribers: savedProfile?.subscribers ?? authUser.subscribers ?? 1250,
        totalViews: savedProfile?.totalViews ?? authUser.totalViews ?? 45800,
      };
      dispatch({ type: 'SET_USER', payload: syncedUser });
    } else {
      // Revert to default channel profile when signed out
      dispatch({
        type: 'SET_USER',
        payload: {
          id: 'my-channel',
          name: 'Atul Sharma',
          email: 'atul@oneplay.com',
          handle: '@atulsharma',
          avatar:
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
          banner:
            'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
          bio: 'Building next-gen streaming apps on OnePlay.',
          subscribers: 1250,
          totalViews: 45800,
        },
      });
    }
  }, [authUser]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    safeSetJSON('oneplay_theme', state.theme);
  }, [state.theme]);

  // Global keydown listener for '?' to open Keyboard Shortcuts Modal
  useEffect(() => {
    const handleGlobalKey = (e) => {
      // Don't trigger if user is typing in an input, textarea, or contentEditable
      const tag = e.target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) {
        return;
      }
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        dispatch({ type: 'OPEN_SHORTCUTS' });
      }
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  const toggleSidebar = () => dispatch({ type: 'TOGGLE_SIDEBAR' });
  const closeSidebar = () => dispatch({ type: 'CLOSE_SIDEBAR' });
  const openSidebar = () => dispatch({ type: 'OPEN_SIDEBAR' });
  const setUser = (user) => dispatch({ type: 'SET_USER', payload: user });
  const updateChannelProfile = (profile) =>
    dispatch({ type: 'UPDATE_CHANNEL_PROFILE', payload: profile });
  const setActiveVideo = (video) => dispatch({ type: 'SET_ACTIVE_VIDEO', payload: video });
  const toggleTheme = () => dispatch({ type: 'TOGGLE_THEME' });

  const openMiniplayer = (video) => dispatch({ type: 'OPEN_MINIPLAYER', payload: video });
  const closeMiniplayer = () => dispatch({ type: 'CLOSE_MINIPLAYER' });
  const toggleMiniplayerPlay = () => dispatch({ type: 'TOGGLE_MINIPLAYER_PLAY' });

  const showToast = (message, type = 'info', duration = 3000) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    dispatch({ type: 'SET_TOAST', payload: { message, type } });
    toastTimeoutRef.current = setTimeout(() => {
      dispatch({ type: 'SET_TOAST', payload: null });
    }, duration);
  };

  const hideToast = () => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    dispatch({ type: 'SET_TOAST', payload: null });
  };

  const toggleSaveVideo = (video) => {
    const isSaved = state.savedVideos.some((v) => v.id === video.id);
    dispatch({ type: 'TOGGLE_SAVE_VIDEO', payload: video });
    showToast(isSaved ? 'Removed from Watch Later' : 'Saved to Watch Later', 'success');
  };

  const toggleLikeVideo = (video) => {
    const isLiked = state.likedVideos.some((v) => v.id === video.id);
    dispatch({ type: 'TOGGLE_LIKE_VIDEO', payload: video });
    showToast(isLiked ? 'Removed from Liked videos' : 'Added to Liked videos', 'success');
  };

  const toggleSubscribe = (channelName) => {
    const isSubscribed = state.subscribedChannels.includes(channelName);
    dispatch({ type: 'TOGGLE_SUBSCRIBE', payload: channelName });
    showToast(
      isSubscribed ? `Unsubscribed from ${channelName}` : `Subscribed to ${channelName}!`,
      'success'
    );
  };

  const setNotificationPreference = (channelName, preference) => {
    dispatch({
      type: 'SET_NOTIFICATION_PREFERENCE',
      payload: { channelName, preference },
    });
    const label =
      preference === 'all'
        ? 'All notifications'
        : preference === 'none'
        ? 'No notifications'
        : 'Personalized notifications';
    showToast(`${label} for ${channelName}`, 'info');
  };

  const updateWatchHistory = (video, currentTime, duration) =>
    dispatch({ type: 'UPDATE_WATCH_HISTORY', payload: { video, currentTime, duration } });

  const removeFromHistory = (videoId) => {
    dispatch({ type: 'REMOVE_FROM_HISTORY', payload: videoId });
    showToast('Removed from watch history', 'info');
  };

  const clearWatchHistory = () => {
    dispatch({ type: 'CLEAR_WATCH_HISTORY' });
    showToast('Watch history cleared', 'info');
  };

  const addSearchQuery = (query) => dispatch({ type: 'ADD_SEARCH_QUERY', payload: query });
  const removeSearchQuery = (query) =>
    dispatch({ type: 'REMOVE_SEARCH_QUERY', payload: query });
  const clearSearchHistory = () => {
    dispatch({ type: 'CLEAR_SEARCH_HISTORY' });
    showToast('Search history cleared', 'info');
  };

  const openShortcutsModal = () => dispatch({ type: 'OPEN_SHORTCUTS' });
  const closeShortcutsModal = () => dispatch({ type: 'CLOSE_SHORTCUTS' });

  const markAllNotificationsRead = () => {
    dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' });
    showToast('All notifications marked as read', 'info');
  };

  const addUserVideo = (video) => {
    dispatch({ type: 'ADD_USER_VIDEO', payload: video });
    showToast('Video uploaded successfully!', 'success');
  };

  const deleteUserVideo = (id) => {
    const video = state.userVideos.find((item) => item.id === id);
    if (video?.isLocal || video?.videoUrl?.startsWith('indexeddb://')) {
      deleteVideoFile(id).catch(() => {});
    }
    dispatch({ type: 'DELETE_USER_VIDEO', payload: id });
    showToast('Video deleted', 'info');
  };

  const updateUserVideo = (video) => {
    dispatch({ type: 'UPDATE_USER_VIDEO', payload: video });
    showToast('Video details updated', 'success');
  };

  const createPlaylist = (payload) => {
    dispatch({ type: 'CREATE_PLAYLIST', payload });
    showToast(`Playlist "${payload.name}" created!`, 'success');
  };

  const deletePlaylist = (playlistId) => {
    dispatch({ type: 'DELETE_PLAYLIST', payload: playlistId });
    showToast('Playlist deleted', 'info');
  };

  const addVideoToPlaylist = (playlistId, video) => {
    dispatch({ type: 'ADD_TO_PLAYLIST', payload: { playlistId, video } });
    showToast('Added to playlist', 'success');
  };

  const removeVideoFromPlaylist = (playlistId, videoId) => {
    dispatch({ type: 'REMOVE_FROM_PLAYLIST', payload: { playlistId, videoId } });
    showToast('Removed from playlist', 'info');
  };

  const toggleVideoInPlaylist = (playlistId, video) => {
    dispatch({ type: 'TOGGLE_IN_PLAYLIST', payload: { playlistId, video } });
  };

  const addToQueue = (video) => {
    dispatch({ type: 'ADD_TO_QUEUE', payload: video });
    showToast(`Added "${video.title.slice(0, 30)}..." to queue`, 'success');
  };

  const removeFromQueue = (videoId) => {
    dispatch({ type: 'REMOVE_FROM_QUEUE', payload: videoId });
    showToast('Removed from queue', 'info');
  };

  const clearQueue = () => {
    dispatch({ type: 'CLEAR_QUEUE' });
    showToast('Queue cleared', 'info');
  };

  const toggleQueueDrawer = () => dispatch({ type: 'TOGGLE_QUEUE_DRAWER' });
  const setQueueDrawerOpen = (isOpen) => dispatch({ type: 'SET_QUEUE_DRAWER_OPEN', payload: isOpen });

  const openUploadModal = () => dispatch({ type: 'OPEN_UPLOAD' });
  const closeUploadModal = () => dispatch({ type: 'CLOSE_UPLOAD' });

  const value = {
    ...state,
    toggleSidebar,
    closeSidebar,
    openSidebar,
    openUploadModal,
    closeUploadModal,
    openShortcutsModal,
    closeShortcutsModal,
    showToast,
    hideToast,
    setUser,
    updateChannelProfile,
    setActiveVideo,
    toggleTheme,
    openMiniplayer,
    closeMiniplayer,
    toggleMiniplayerPlay,
    toggleSaveVideo,
    toggleLikeVideo,
    toggleSubscribe,
    setNotificationPreference,
    updateWatchHistory,
    removeFromHistory,
    clearWatchHistory,
    addSearchQuery,
    removeSearchQuery,
    clearSearchHistory,
    markAllNotificationsRead,
    addUserVideo,
    deleteUserVideo,
    updateUserVideo,
    createPlaylist,
    deletePlaylist,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    toggleVideoInPlaylist,
    addToQueue,
    removeFromQueue,
    clearQueue,
    toggleQueueDrawer,
    setQueueDrawerOpen,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
