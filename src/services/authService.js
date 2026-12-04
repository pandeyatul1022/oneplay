/**
 * OnePlay Authentication Service
 * ─────────────────────────────────────────────────────────────────
 * Centralised auth layer. Currently uses localStorage-based mock
 * sessions so the app works without a backend.
 *
 * To connect a real backend, replace the method bodies below with
 * actual fetch/axios calls — the rest of the app uses only the
 * public API exported here, so nothing else needs to change.
 * ─────────────────────────────────────────────────────────────────
 */

import { APP_CONFIG } from '../constants/config.js';

const SESSION_KEY = 'oneplay_auth_session';
const TOKEN_KEY = 'oneplay_auth_token';

// ─── helpers ──────────────────────────────────────────────────────

function safeParseJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    return parsed;
  } catch {
    localStorage.removeItem(key);
    localStorage.removeItem(TOKEN_KEY);
    return fallback;
  }
}

function persistSession(user, token) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  localStorage.setItem(TOKEN_KEY, token);
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

async function apiRequest(endpoint, body) {
  let response;
  try {
    response = await fetch(`${APP_CONFIG.apiBaseUrl}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'include',
    });
  } catch {
    throw new Error('Authentication server is unavailable. Check VITE_API_URL.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Authentication failed (${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(data?.message || data?.error || 'Authentication failed.');
  }
  if (!data?.user || !data?.token) {
    throw new Error('Authentication server returned an invalid response.');
  }
  return data;
}

function loadGoogleIdentityScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }

    const existing = document.querySelector('script[data-google-identity]');
    if (existing) {
      existing.addEventListener('load', resolve, { once: true });
      existing.addEventListener('error', () => reject(new Error('Could not load Google Identity Services.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.googleIdentity = 'true';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Could not load Google Identity Services.'));
    document.head.appendChild(script);
  });
}

// ─── mock helpers (remove when backend is live) ───────────────────

/** Simulate network latency */
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Generate a simple mock JWT-shaped token (NOT secure — only for
 * frontend demo purposes). Replace with a real token from the
 * backend in production.
 */
function mockToken(userId) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({ sub: userId, iat: Date.now(), exp: Date.now() + 86400000 })
  );
  const sig = btoa('mock-signature');
  return `${header}.${payload}.${sig}`;
}

// ─── public API ───────────────────────────────────────────────────

const authService = {
  /**
   * Sign in with email + password.
   * @returns {{ user: object, token: string }}
   */
  async login(email, password) {
    if (!email || !password) {
      throw new Error('Email and password are required.');
    }
    if (password.length < 6) {
      throw new Error('Invalid credentials.');
    }

    if (!APP_CONFIG.demoAuthEnabled) {
      const data = await apiRequest('/auth/login', { email, password });
      persistSession(data.user, data.token);
      return data;
    }

    await delay(800);

    const user = {
      id: 'user-' + Date.now(),
      name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      email,
      handle: '@' + email.split('@')[0],
      avatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      provider: 'email',
    };
    const token = mockToken(user.id);

    persistSession(user, token);
    return { user, token };
  },

  /**
   * Create a new account.
   * @returns {{ user: object, token: string }}
   */
  async signup(name, email, password) {
    if (!name || !email || !password) {
      throw new Error('All fields are required.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    if (!APP_CONFIG.demoAuthEnabled) {
      const data = await apiRequest('/auth/signup', { name, email, password });
      persistSession(data.user, data.token);
      return data;
    }

    await delay(900);

    const user = {
      id: 'user-' + Date.now(),
      name,
      email,
      handle: '@' + email.split('@')[0],
      avatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      provider: 'email',
    };
    const token = mockToken(user.id);

    persistSession(user, token);
    return { user, token };
  },

  /**
   * Opens Google OAuth and sends the access token to the backend for verification.
   *
   * @returns {{ user: object, token: string }}
   */
  async googleSignIn() {
    if (!APP_CONFIG.googleClientId) {
      throw new Error(
        'Google sign-in is not configured. Add VITE_GOOGLE_CLIENT_ID and restart the app.'
      );
    }

    await loadGoogleIdentityScript();

    return new Promise((resolve, reject) => {
      if (!window.google?.accounts?.oauth2) {
        reject(new Error('Google OAuth is unavailable in this browser.'));
        return;
      }

      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: APP_CONFIG.googleClientId,
        scope: 'openid email profile',
        callback: async (tokenResponse) => {
          try {
            if (tokenResponse?.error || !tokenResponse?.access_token) {
              throw new Error(tokenResponse?.error_description || 'Google sign-in was cancelled.');
            }

            let data;
            try {
              data = await apiRequest('/auth/google', {
                accessToken: tokenResponse.access_token,
              });
            } catch (apiError) {
              if (!apiError?.message?.includes('Authentication server is unavailable')) {
                throw apiError;
              }
              const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
              });
              if (!profileRes.ok) {
                throw new Error('Could not fetch Google profile.');
              }
              const profile = await profileRes.json();
              const handleBase = (profile.email || profile.name || 'user')
                .split('@')[0]
                .toLowerCase()
                .replace(/[^a-z0-9_]/g, '');
              data = {
                user: {
                  id: profile.sub || `google_${Date.now()}`,
                  name: profile.name || 'Google User',
                  email: profile.email || '',
                  avatar: profile.picture || '',
                  handle: `@${handleBase || 'user'}`,
                },
                token: tokenResponse.access_token,
              };
            }
            persistSession(data.user, data.token);
            resolve(data);
          } catch (error) {
            reject(error);
          }
        },
        error_callback: (error) => {
          reject(new Error(error?.message || 'Google sign-in popup was blocked or unavailable.'));
        },
      });
      tokenClient.requestAccessToken({ prompt: 'select_account' });
    });
  },

  /**
   * Log the user out.
   */
  async logout() {
    // ── TODO: call backend to invalidate token ────────────────
    // await fetch(`${APP_CONFIG.apiBaseUrl}/auth/logout`, {
    //   method: 'POST',
    //   headers: { Authorization: `Bearer ${authService.getToken()}` },
    // });
    // ──────────────────────────────────────────────────────────

    if (!APP_CONFIG.demoAuthEnabled) {
      const token = localStorage.getItem(TOKEN_KEY);
      try {
        await fetch(`${APP_CONFIG.apiBaseUrl}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token ? 'Bearer ' + token : '',
          },
          credentials: 'include',
        });
      } catch {
        // Local logout must always complete if the backend is unavailable.
      }
    }

    clearSession();
  },

  /**
   * Restore a persisted session (called once on app startup).
   * @returns {{ user: object, token: string } | null}
   */
  getSession() {
    const user = safeParseJSON(SESSION_KEY);
    const token = localStorage.getItem(TOKEN_KEY);
    if (user && token) return { user, token };
    return null;
  },

  /** Return the stored JWT (for use in API request headers). */
  getToken() {
    return localStorage.getItem(TOKEN_KEY) || null;
  },
};

export default authService;
