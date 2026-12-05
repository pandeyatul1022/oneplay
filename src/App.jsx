import { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './store/AppContext.jsx';
import { AuthProvider } from './features/auth/index.js';
import AppRoutes from './routes/AppRoutes.jsx';
import Navbar from './components/layout/Navbar/Navbar.jsx';
import Sidebar from './components/layout/Sidebar/Sidebar.jsx';
import Miniplayer from './components/layout/Miniplayer/Miniplayer.jsx';
import QueueDrawer from './components/layout/QueueDrawer/QueueDrawer.jsx';
import BottomNav from './components/layout/BottomNav/BottomNav.jsx';
import Toast from './components/common/Toast/Toast.jsx';
import KeyboardShortcutsModal from './components/common/ShortcutsModal/KeyboardShortcutsModal.jsx';
import { UploadModal } from './features/upload/index.js';
import ErrorBoundary from './components/common/ErrorBoundary/ErrorBoundary.jsx';
import PWAInstallBanner from './components/common/PWAInstallBanner/PWAInstallBanner.jsx';
import './styles/global.css';

function MainLayout() {
  const {
    isSidebarOpen,
    closeSidebar,
    openSidebar,
    isShortcutsOpen,
    openShortcutsModal,
    closeShortcutsModal,
    isUploadModalOpen,
    closeUploadModal,
    showToast,
  } = useApp();
  const location = useLocation();
  const isWatchPage = location.pathname.startsWith('/watch/');

  useEffect(() => {
    if (isWatchPage || window.innerWidth <= 1024) {
      closeSidebar();
    } else {
      openSidebar();
    }
  }, [location.pathname, isWatchPage]);

  // Global YouTube Keyboard Shortcuts Cheat Sheet (? key)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable) {
        return;
      }
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        if (isShortcutsOpen) {
          closeShortcutsModal();
        } else {
          openShortcutsModal();
        }
      } else if (e.key === 'Escape' && isShortcutsOpen) {
        closeShortcutsModal();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isShortcutsOpen, openShortcutsModal, closeShortcutsModal]);

  return (
    <div className="app">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      <Navbar />
      <div className="app__container">
        <Sidebar isWatchPage={isWatchPage} />
        <main
          id="main-content"
          tabIndex={-1}
          className={`app__main ${
            isWatchPage
              ? 'app__main--watch'
              : !isSidebarOpen
              ? 'app__main--collapsed'
              : ''
          }`}
        >
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
        </main>
      </div>

      {/* Global Floating Miniplayer */}
      <Miniplayer />

      {/* Global Floating YouTube Queue Drawer */}
      <QueueDrawer />

      {/* Mobile Bottom Navigation */}
      {!isWatchPage && <BottomNav />}

      {/* Global Interactive Elements */}
      <PWAInstallBanner />
      <Toast />
      <KeyboardShortcutsModal />
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={closeUploadModal}
        onUploadSuccess={() => {
          showToast('Video uploaded! Now available in your feed.', 'success');
          closeUploadModal();
        }}
      />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <MainLayout />
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
