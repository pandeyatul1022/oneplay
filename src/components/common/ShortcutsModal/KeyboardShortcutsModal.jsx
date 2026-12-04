import { X, Keyboard } from 'lucide-react';
import { useApp } from '../../../store/AppContext.jsx';
import { useModalAccessibility } from '../../../hooks/useModalAccessibility.js';
import './KeyboardShortcutsModal.css';

export default function KeyboardShortcutsModal() {
  const { isShortcutsOpen, closeShortcutsModal } = useApp();
  const dialogRef = useModalAccessibility(isShortcutsOpen, closeShortcutsModal);

  if (!isShortcutsOpen) return null;

  const playbackShortcuts = [
    { desc: 'Toggle Play / Pause', keys: ['k', 'Space'] },
    { desc: 'Rewind 10 seconds', keys: ['j'] },
    { desc: 'Fast forward 10 seconds', keys: ['l'] },
    { desc: 'Rewind 5 seconds', keys: ['←'] },
    { desc: 'Forward 5 seconds', keys: ['→'] },
    { desc: 'Mute / Unmute audio', keys: ['m'] },
    { desc: 'Seek to 0% – 90%', keys: ['0..9'] },
    { desc: 'Increase speed', keys: ['>'] },
    { desc: 'Decrease speed', keys: ['<'] },
  ];

  const viewShortcuts = [
    { desc: 'Toggle Fullscreen', keys: ['f'] },
    { desc: 'Toggle Theater mode', keys: ['t'] },
    { desc: 'Toggle Miniplayer', keys: ['i'] },
    { desc: 'Open Keyboard Shortcuts', keys: ['?'] },
    { desc: 'Dismiss / Close modal', keys: ['Esc'] },
  ];

  return (
    <div className="shortcuts-modal-overlay" onClick={closeShortcutsModal}>
      <div
        ref={dialogRef}
        className="shortcuts-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
      >
        <div className="shortcuts-modal__header">
          <div className="shortcuts-modal__title-group">
            <Keyboard size={22} color="var(--color-primary)" />
            <h2 id="shortcuts-title" className="shortcuts-modal__title">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            type="button"
            className="shortcuts-modal__close-btn"
            onClick={closeShortcutsModal}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="shortcuts-modal__body">
          <div className="shortcuts-section">
            <h3 className="shortcuts-section__title">Playback</h3>
            <div className="shortcuts-grid">
              {playbackShortcuts.map((item, index) => (
                <div key={index} className="shortcut-row">
                  <span className="shortcut-desc">{item.desc}</span>
                  <div className="shortcut-keys">
                    {item.keys.map((k, kIdx) => (
                      <kbd key={kIdx} className="shortcut-key">
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="shortcuts-section">
            <h3 className="shortcuts-section__title">Display & Window</h3>
            <div className="shortcuts-grid">
              {viewShortcuts.map((item, index) => (
                <div key={index} className="shortcut-row">
                  <span className="shortcut-desc">{item.desc}</span>
                  <div className="shortcut-keys">
                    {item.keys.map((k, kIdx) => (
                      <kbd key={kIdx} className="shortcut-key">
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
