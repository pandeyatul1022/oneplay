import { useState, useRef, useEffect } from 'react';
import { Mic, X, Sparkles, Languages } from 'lucide-react';
import './VoiceSearchModal.css';
import { useModalAccessibility } from '../../../hooks/useModalAccessibility.js';

function VoiceSearchModal({ isOpen, onClose, onSearch }) {
  const dialogRef = useModalAccessibility(isOpen, onClose);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [statusMessage, setStatusMessage] = useState('Listening...');
  const [selectedLang, setSelectedLang] = useState('en-IN'); // 'en-IN' or 'hi-IN'
  const [audioVolume, setAudioVolume] = useState(0); // 0 to 1

  const recognitionRef = useRef(null);
  const audioContextRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const animFrameRef = useRef(null);

  const SUGGESTED_QUERIES = {
    'en-IN': [
      'Trending Songs',
      'React 19 Tutorial',
      'Gaming Highlights',
      'Tech News',
      'Standup Comedy'
    ],
    'hi-IN': [
      'बॉलीवुड गाने',
      'नई हिंदी फिल्में',
      'टेक रिव्यु 2026',
      'कॉमेडी वीडियो',
      'लाइव क्रिकेट मैच'
    ]
  };

  // Prevent background scrollbar jump when modal is open
  useEffect(() => {
    if (isOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Clean up AudioContext & MediaStream
  const stopAudioVisualizer = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try {
        audioContextRef.current.close();
      } catch (_) {}
      audioContextRef.current = null;
    }
    setAudioVolume(0);
  };

  // Start Real-Time Audio Visualizer (Live Mic Volume)
  const startAudioVisualizer = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.5;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateVolume = () => {
        if (!mediaStreamRef.current) return;
        analyser.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalized = Math.min(1, Math.max(0, avg / 128));
        setAudioVolume(normalized);

        animFrameRef.current = requestAnimationFrame(updateVolume);
      };

      updateVolume();
    } catch (err) {
      console.warn('Audio visualizer error / permission not granted:', err);
    }
  };

  // Speech Recognition lifecycle
  useEffect(() => {
    if (!isOpen) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
      stopAudioVisualizer();
      setIsListening(false);
      setTranscript('');
      setStatusMessage(selectedLang === 'hi-IN' ? 'सुन रहा हूँ...' : 'Listening...');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setStatusMessage(
        selectedLang === 'hi-IN'
          ? 'इस ब्राउज़र में वॉइस सर्च समर्थित नहीं है।'
          : 'Voice recognition is not supported in this browser.'
      );
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = selectedLang;
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
        setStatusMessage(selectedLang === 'hi-IN' ? 'सुन रहा हूँ...' : 'Listening...');
        setTranscript('');
        // On mobile browsers, getUserMedia steals the mic from SpeechRecognition
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        if (!isMobile) {
          startAudioVisualizer();
        } else {
          setAudioVolume(0.45);
        }
      };

      recognition.onresult = (event) => {
        let interimText = '';
        let finalText = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalText += event.results[i][0].transcript;
          } else {
            interimText += event.results[i][0].transcript;
          }
        }

        const currentText = finalText || interimText;
        setTranscript(currentText);

        if (finalText) {
          setIsListening(false);
          stopAudioVisualizer();
          setStatusMessage(selectedLang === 'hi-IN' ? 'सर्च किया जा रहा है...' : 'Searching OnePlay...');
          setTimeout(() => {
            onSearch(finalText.trim());
            onClose();
          }, 650);
        }
      };

      recognition.onerror = (err) => {
        console.warn('Voice recognition error:', err);
        setIsListening(false);
        stopAudioVisualizer();
        if (err.error === 'not-allowed') {
          setStatusMessage(
            selectedLang === 'hi-IN'
              ? 'माइक ब्लॉक है। कृपया ब्राउज़र सेटिंग्स में अनुमति दें।'
              : 'Microphone access blocked. Please allow mic in settings.'
          );
        } else if (err.error === 'no-speech') {
          setStatusMessage(
            selectedLang === 'hi-IN'
              ? 'सुनाई नहीं दिया। बोलने के लिए माइक पर टैप करें।'
              : "Didn't catch that. Tap the mic to try again."
          );
        } else {
          setStatusMessage(
            selectedLang === 'hi-IN' ? 'बोलने के लिए माइक दबाएं' : 'Tap microphone to speak'
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        stopAudioVisualizer();
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('Recognition start error:', err);
      setIsListening(false);
      stopAudioVisualizer();
      setStatusMessage(
        selectedLang === 'hi-IN' ? 'बोलने के लिए माइक दबाएं' : 'Tap microphone to speak'
      );
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
      stopAudioVisualizer();
    };
  }, [isOpen, selectedLang, onSearch, onClose]);

  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
      stopAudioVisualizer();
      setIsListening(false);
      setStatusMessage(
        selectedLang === 'hi-IN' ? 'बोलने के लिए माइक दबाएं' : 'Tap microphone to speak'
      );
    } else {
      try {
        setTranscript('');
        setStatusMessage(selectedLang === 'hi-IN' ? 'सुन रहा हूँ...' : 'Listening...');
        if (recognitionRef.current) {
          recognitionRef.current.start();
        }
      } catch (_) {}
    }
  };

  const handleSuggestionClick = (query) => {
    onSearch(query);
    onClose();
  };

  if (!isOpen) return null;

  const currentSuggestions = SUGGESTED_QUERIES[selectedLang] || SUGGESTED_QUERIES['en-IN'];

  return (
    <div className="voice-modal-backdrop animate-fadeIn" onClick={onClose}>
      <div ref={dialogRef} className="voice-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Voice search">
        {/* Header with Bilingual Language Toggle */}
        <div className="voice-modal__header">
          <div className="voice-modal__title-wrap">
            <h2 className="voice-modal__title">{statusMessage}</h2>
            <span className="voice-modal__subtitle">
              {transcript
                ? selectedLang === 'hi-IN'
                  ? 'पहचाना गया टेक्स्ट:'
                  : 'Recognized text:'
                : selectedLang === 'hi-IN'
                ? 'हिंदी या अंग्रेज़ी में साफ बोलें'
                : 'Speak clearly in English or Hindi'}
            </span>
          </div>

          <div className="voice-modal__header-actions">
            {/* Bilingual Switcher */}
            <div className="voice-lang-toggle">
              <Languages size={14} className="voice-lang-icon" />
              <button
                type="button"
                className={`voice-lang-btn ${selectedLang === 'en-IN' ? 'voice-lang-btn--active' : ''}`}
                onClick={() => setSelectedLang('en-IN')}
                title="English"
              >
                EN
              </button>
              <button
                type="button"
                className={`voice-lang-btn ${selectedLang === 'hi-IN' ? 'voice-lang-btn--active' : ''}`}
                onClick={() => setSelectedLang('hi-IN')}
                title="हिंदी (Hindi)"
              >
                हिन्दी
              </button>
            </div>

            <button
              type="button"
              className="voice-modal__close-btn"
              onClick={onClose}
              aria-label="Close voice search"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Live Transcript Display */}
        <div className="voice-modal__transcript-box">
          {transcript ? (
            <p className="voice-modal__transcript-text">"{transcript}"</p>
          ) : (
            <p className="voice-modal__transcript-placeholder">
              {isListening
                ? selectedLang === 'hi-IN'
                  ? 'कुछ बोलें, जैसे "बॉलीवुड गाने" या "टेक रिव्यु"...'
                  : 'Say something like "Bollywood Songs" or "Coding Tutorial"...'
                : selectedLang === 'hi-IN'
                ? 'बोलने के लिए माइक्रोफ़ोन पर टैप करें'
                : 'Tap the microphone to speak'}
            </p>
          )}
        </div>

        {/* Center Microphone (YouTube Style Clean Responsive Pulse, No Eclipse Shapes) */}
        <div className="voice-modal__center">
          <div className="voice-mic-stage">
            <button
              type="button"
              className={`voice-mic-button ${isListening ? 'voice-mic-button--active' : ''}`}
              onClick={toggleListening}
              title={isListening ? 'Click to pause' : 'Click to speak'}
              aria-label="Microphone"
              style={{
                transform: `scale(${1 + audioVolume * 0.1})`,
                boxShadow: isListening
                  ? `0 0 0 ${10 + audioVolume * 14}px rgba(255, 59, 48, 0.22), 0 0 0 ${20 + audioVolume * 20}px rgba(255, 59, 48, 0.08), 0 10px 28px rgba(255, 59, 48, 0.45)`
                  : undefined
              }}
            >
              <Mic size={36} color="#ffffff" strokeWidth={2.2} />
            </button>
          </div>

          {/* Equalizer Sound Waves (Fixed Slot, Stable Layout) */}
          <div
            className="voice-equalizer-wrapper"
            style={{
              opacity: isListening ? 1 : 0,
              pointerEvents: 'none'
            }}
          >
            <div className="voice-equalizer">
              <span
                className="voice-bar voice-bar--1"
                style={{ height: `${6 + audioVolume * 24}px` }}
              />
              <span
                className="voice-bar voice-bar--2"
                style={{ height: `${10 + audioVolume * 30}px` }}
              />
              <span
                className="voice-bar voice-bar--3"
                style={{ height: `${14 + audioVolume * 34}px` }}
              />
              <span
                className="voice-bar voice-bar--4"
                style={{ height: `${10 + audioVolume * 28}px` }}
              />
              <span
                className="voice-bar voice-bar--5"
                style={{ height: `${6 + audioVolume * 22}px` }}
              />
            </div>
          </div>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="voice-modal__suggestions">
          <div className="voice-modal__suggestions-label">
            <Sparkles size={13} color="var(--color-primary)" />
            <span>{selectedLang === 'hi-IN' ? 'ये बोलकर देखें:' : 'Try saying:'}</span>
          </div>
          <div className="voice-modal__pills">
            {currentSuggestions.map((q) => (
              <button
                key={q}
                type="button"
                className="voice-modal__pill"
                onClick={() => handleSuggestionClick(q)}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default VoiceSearchModal;
