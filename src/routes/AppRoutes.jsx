import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import PageLoader from '../components/common/PageLoader/PageLoader.jsx';

// Route-level code splitting: chunks are loaded on-demand
const HomePage = lazy(() => import('../pages/HomePage.jsx'));
const WatchPage = lazy(() => import('../pages/WatchPage.jsx'));
const ChannelPage = lazy(() => import('../pages/ChannelPage.jsx'));
const SearchPage = lazy(() => import('../pages/SearchPage.jsx'));
const ShortsPage = lazy(() => import('../pages/ShortsPage.jsx'));
const LiveStreamPage = lazy(() => import('../pages/LiveStreamPage.jsx'));
const TrendingPage = lazy(() => import('../pages/TrendingPage.jsx'));
const StudioPage = lazy(() => import('../pages/StudioPage.jsx'));
const PlaylistsPage = lazy(() => import('../pages/PlaylistsPage.jsx'));
const YouPage = lazy(() => import('../pages/YouPage.jsx'));
const SubscriptionsPage = lazy(() => import('../pages/SubscriptionsPage.jsx'));
const HashtagPage = lazy(() => import('../pages/HashtagPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'));

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shorts" element={<ShortsPage />} />
        <Route path="/live" element={<LiveStreamPage />} />
        <Route path="/trending" element={<TrendingPage />} />
        <Route path="/subscriptions" element={<SubscriptionsPage />} />
        <Route path="/history" element={<PlaylistsPage />} />
        <Route path="/playlists" element={<PlaylistsPage />} />
        <Route path="/downloads" element={<PlaylistsPage />} />
        <Route path="/liked" element={<PlaylistsPage />} />
        <Route path="/watch-later" element={<PlaylistsPage />} />
        <Route path="/studio" element={<StudioPage />} />
        <Route path="/you" element={<YouPage />} />
        <Route path="/watch/:videoId" element={<WatchPage />} />
        <Route path="/channel/:channelId" element={<ChannelPage />} />
        <Route path="/hashtag/:tag" element={<HashtagPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
