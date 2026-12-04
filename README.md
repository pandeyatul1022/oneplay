# OnePlay — Stream, Watch & Share

[![OnePlay CI](https://github.com/pandeyatul1022/oneplay/actions/workflows/ci.yml/badge.svg)](https://github.com/pandeyatul1022/oneplay/actions/workflows/ci.yml)

OnePlay is a modern, full-stack YouTube-style video streaming platform built with **React 19**, **Vite**, **HLS.js**, **Express**, and **MongoDB** — engineered with route-level code splitting, offline IndexedDB playback, PWA support, and automated unit + E2E testing.

---

## ✨ Key Features

- **🎬 Custom HLS Video Player:** Adaptive bitrate streaming (`.m3u8` via dynamically loaded `hls.js`), Ambient Mode, Picture-in-Picture (PiP), Theater Mode, Sleep Timer, Auto-Chapters from descriptions, End-Screen Cards, and YouTube-standard keyboard shortcuts (`Space`, `J/K/L`, `M`, `F`, `T`, `I`, `C`, `0-9`).
- **✂️ Clips, Transcripts & Timestamp Sharing:** Create 5–60s video clips, read interactive synced transcripts, and share links starting at exact timestamps (`?t=`).
- **📱 Shorts Feed (`/shorts`):** Vertical 9:16 video feed with category filters, mouse-wheel & touch swipe navigation, double-tap heart burst, and direct Shorts upload.
- **📡 Live Streams Hub (`/live`):** Multi-stream dashboard with category tabs, live viewer fluctuations, and real-time simulated chat.
- **🔥 Trending (`/trending`):** Engagement & recency-ranked trending feed with category tabs (*Now, Music, Gaming, Movies*) and personalized *Trending for you* shelf.
- **🗂️ Floating Queue Drawer & Playlists:** Add videos to session queue, reorder/play next, or save to custom playlists and Watch Later.
- **💬 Threaded Comments & Community:** Nested replies, Creator Heart (❤️), Pinned Comments (📌), Channel Community Tab with polls, and Report Modal.
- **📥 Offline Downloads & PWA:** Save videos locally via `IndexedDB`, installable PWA with Service Worker caching and install banner.
- **🛡️ Enterprise-Ready Architecture:** Route-level `React.lazy` + `Suspense`, `ErrorBoundary` crash protection, `helmet` + `express-rate-limit` + XSS sanitization on backend, and WCAG accessibility (`Skip to main content`, `:focus-visible`, `aria-live`).

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite 8, React Router 7, Lucide Icons, HLS.js, CSS Design System
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT Auth, Multer, Helmet, Express Rate Limit
- **Testing & CI:** Vitest, React Testing Library, Playwright (E2E), GitHub Actions

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
cd server && npm install && cd ..
```

### 2. Run Frontend (Dev)
```bash
npm run dev
```
Opens at `http://localhost:3000`.

### 3. Run Full-Stack (Frontend + Backend)
```bash
npm run fullstack
```

### 4. Run Tests & Build
```bash
npm test          # Unit & component tests (Vitest)
npm run test:e2e  # E2E browser tests (Playwright)
npm run build     # Production build
```
