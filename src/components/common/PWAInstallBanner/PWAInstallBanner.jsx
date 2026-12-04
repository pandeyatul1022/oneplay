import { useState, useEffect } from 'react';
import { Download, X, Smartphone } from 'lucide-react';
import './PWAInstallBanner.css';

export default function PWAInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if dismissed in this session
    const isDismissed = sessionStorage.getItem('oneplay_pwa_dismissed') === 'true';
    if (isDismissed) return;

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem('oneplay_pwa_dismissed', 'true');
  };

  if (!isVisible) return null;

  return (
    <div className="pwa-banner animate-fadeInUp">
      <div className="pwa-banner__icon">
        <Smartphone size={22} />
      </div>
      <div className="pwa-banner__info">
        <h4 className="pwa-banner__title">Install OnePlay App</h4>
        <p className="pwa-banner__desc">
          Add to home screen for instant playback, offline access & full-screen mode.
        </p>
      </div>
      <div className="pwa-banner__actions">
        <button
          type="button"
          className="pwa-banner__install-btn"
          onClick={handleInstallClick}
        >
          <Download size={15} />
          <span>Install</span>
        </button>
        <button
          type="button"
          className="pwa-banner__close-btn"
          onClick={handleDismiss}
          aria-label="Dismiss banner"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}

