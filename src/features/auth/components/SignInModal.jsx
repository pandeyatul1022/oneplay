import { useState, useEffect } from 'react';
import { X, LogIn, CheckCircle, UserPlus, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { validateEmail } from '../../../utils/validators.js';
import oneplayWordmark from '../../../assets/images/oneplay_wordmark.png';
import './SignInModal.css';
import { useModalAccessibility } from '../../../hooks/useModalAccessibility.js';

export default function SignInModal({ isOpen, onClose }) {
  const { login, signup, googleSignIn, isLoading, error, clearError } = useAuth();
  const dialogRef = useModalAccessibility(isOpen, onClose);

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Reset form state every time the modal opens
  useEffect(() => {
    if (isOpen) {
      setMode('signin');
      setName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setLocalError('');
      setIsSuccess(false);
      clearError();
    }
  }, [isOpen, clearError]);

  if (!isOpen) return null;

  // ── client-side validation ────────────────────────────────────

  function validate() {
    if (mode === 'signup' && !name.trim()) {
      return 'Name is required.';
    }
    if (!email.trim()) {
      return 'Email is required.';
    }
    if (!validateEmail(email)) {
      return 'Please enter a valid email address.';
    }
    if (!password) {
      return 'Password is required.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    if (mode === 'signup' && password !== confirmPassword) {
      return 'Passwords do not match.';
    }
    return null;
  }

  // ── handlers ──────────────────────────────────────────────────

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError('');
    clearError();

    const validationError = validate();
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    try {
      if (mode === 'signup') {
        await signup(name.trim(), email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 1200);
    } catch {
      // error is already set in AuthContext
    }
  }

  async function handleGoogleSignIn() {
    setLocalError('');
    clearError();
    try {
      await googleSignIn();
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 1200);
    } catch {
      // error is already set in AuthContext
    }
  }

  function switchMode() {
    setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
    setLocalError('');
    clearError();
  }

  const displayError = localError || error;

  // ── render ────────────────────────────────────────────────────

  return (
    <div className="signin-modal-overlay" onClick={onClose}>
      <div
        ref={dialogRef}
        className="signin-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="signin-title"
      >
        <div className="signin-modal__header">
          <div className="signin-modal__brand">
            <img src={oneplayWordmark} alt="OnePlay" className="signin-modal__logo" />
          </div>
          <button
            type="button"
            className="signin-modal__close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="signin-modal__body">
          <div className="signin-modal__intro">
            <h2 id="signin-title" className="signin-modal__title">
              {isSuccess
                ? (mode === 'signup' ? 'Account Created!' : 'Signed In!')
                : (mode === 'signup' ? 'Create your account' : 'Sign in to OnePlay')}
            </h2>
            {!isSuccess && (
              <p className="signin-modal__subtitle">
                {mode === 'signup'
                  ? 'Join OnePlay to like videos, comment, and subscribe.'
                  : 'to like videos, leave comments, and subscribe to channels.'}
              </p>
            )}
          </div>

          {isSuccess ? (
            <div className="signin-modal__success">
              <CheckCircle size={44} />
              <h3>
                {mode === 'signup' ? 'Welcome to OnePlay!' : 'Welcome back!'}
              </h3>
              <p>Redirecting…</p>
            </div>
          ) : (
            <>
              {/* Error banner */}
              {displayError && (
                <div className="signin-modal__error" role="alert">
                  <AlertCircle size={16} />
                  <span>{displayError}</span>
                </div>
              )}

              <form className="signin-modal__form" onSubmit={handleSubmit} noValidate>
                {mode === 'signup' && (
                  <div className="signin-modal__field">
                    <label className="signin-modal__label" htmlFor="signin-name">
                      Full Name
                    </label>
                    <input
                      id="signin-name"
                      type="text"
                      required
                      className="signin-modal__input"
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={isLoading}
                      autoFocus
                    />
                  </div>
                )}

                <div className="signin-modal__field">
                  <label className="signin-modal__label" htmlFor="signin-email">
                    Email
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    required
                    className="signin-modal__input"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    autoFocus={mode === 'signin'}
                  />
                </div>

                <div className="signin-modal__field">
                  <label className="signin-modal__label" htmlFor="signin-password">
                    Password
                  </label>
                  <input
                    id="signin-password"
                    type="password"
                    required
                    minLength={6}
                    className="signin-modal__input"
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                  />
                </div>

                {mode === 'signup' && (
                  <div className="signin-modal__field">
                    <label className="signin-modal__label" htmlFor="signin-confirm">
                      Confirm Password
                    </label>
                    <input
                      id="signin-confirm"
                      type="password"
                      required
                      className="signin-modal__input"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="signin-modal__submit-btn"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={18} className="signin-modal__spinner" />
                      <span>{mode === 'signup' ? 'Creating account…' : 'Signing in…'}</span>
                    </>
                  ) : (
                    <>
                      {mode === 'signup' ? <UserPlus size={18} /> : <LogIn size={18} />}
                      <span>{mode === 'signup' ? 'Create Account' : 'Sign In'}</span>
                    </>
                  )}
                </button>
              </form>

              <div className="signin-modal__divider">or</div>

              <button
                type="button"
                className="signin-modal__google-btn"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
              >
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="signin-modal__footer">
                {mode === 'signin' ? (
                  <>
                    Don&apos;t have an account?{' '}
                    <span className="signin-modal__link" onClick={switchMode}>
                      Create account
                    </span>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <span className="signin-modal__link" onClick={switchMode}>
                      Sign in
                    </span>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
