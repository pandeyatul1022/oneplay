import { useEffect } from 'react';

/**
 * Attaches YouTube-standard keyboard shortcuts to the video player.
 */
export function usePlayerShortcuts({
  videoRef,
  isPlaying,
  duration,
  playbackRate,
  onToggleTheater,
  onOpenMiniplayer,
  togglePlay,
  toggleMute,
  toggleFullscreen,
  togglePictureInPicture,
  setSubtitleLanguage,
  handleSpeedChange,
  triggerFeedback,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable) {
        return;
      }

      if (!videoRef.current) return;
      const v = videoRef.current;

      if (e.code === 'Space' || e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        v.currentTime = Math.max(0, v.currentTime - 10);
        triggerFeedback('-10s ⏪');
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        v.currentTime = Math.min(duration, v.currentTime + 10);
        triggerFeedback('+10s ⏩');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        v.currentTime = Math.max(0, v.currentTime - 5);
        triggerFeedback('-5s ⏪');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        v.currentTime = Math.min(duration, v.currentTime + 5);
        triggerFeedback('+5s ⏩');
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePictureInPicture();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        if (onToggleTheater) onToggleTheater();
      } else if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        if (onOpenMiniplayer) onOpenMiniplayer();
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        setSubtitleLanguage((prev) => {
          const next = prev === 'Off' ? 'English' : 'Off';
          triggerFeedback(`Subtitles: ${next}`);
          return next;
        });
      } else if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        const percent = parseInt(e.key, 10) * 10;
        v.currentTime = (percent / 100) * duration;
        triggerFeedback(`Seek ${percent}%`);
      } else if (e.key === '>' || (e.shiftKey && e.key === '.')) {
        e.preventDefault();
        const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
        const nextSpeed = speeds.find((s) => s > playbackRate) || 2;
        handleSpeedChange(nextSpeed);
      } else if (e.key === '<' || (e.shiftKey && e.key === ',')) {
        e.preventDefault();
        const speeds = [2, 1.5, 1.25, 1, 0.75, 0.5];
        const prevSpeed = speeds.find((s) => s < playbackRate) || 0.5;
        handleSpeedChange(prevSpeed);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    videoRef,
    isPlaying,
    duration,
    playbackRate,
    onToggleTheater,
    onOpenMiniplayer,
    togglePlay,
    toggleMute,
    toggleFullscreen,
    togglePictureInPicture,
    setSubtitleLanguage,
    handleSpeedChange,
    triggerFeedback,
  ]);
}
