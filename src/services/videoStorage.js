/**
 * OnePlay Video Storage Service
 * ─────────────────────────────────────────────────────────────────
 * Persists uploaded video files and offline downloaded videos in IndexedDB
 * so they survive page refreshes and can be played completely offline (PWA).
 * ─────────────────────────────────────────────────────────────────
 */

import { APP_CONFIG } from '../constants/config.js';

const DB_NAME = 'oneplay_videos';
const DB_VERSION = 2;
const STORE_NAME = 'video_files';
const DOWNLOADS_STORE = 'downloaded_videos';

// ─── IndexedDB bootstrap ──────────────────────────────────────────

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(DOWNLOADS_STORE)) {
        db.createObjectStore(DOWNLOADS_STORE, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ─── User Uploads API ─────────────────────────────────────────────

/**
 * Store an uploaded video File/Blob in IndexedDB under the given id.
 * @param {string} id   – Unique video identifier (matches metadata id)
 * @param {File}   file – The video file to persist
 */
export async function saveVideoFile(id, file) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put({
      id,
      blob: file,
      name: file.name,
      type: file.type,
      size: file.size,
      storedAt: new Date().toISOString(),
    });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Retrieve a video blob from IndexedDB (checking uploads first, then offline downloads)
 * and return a fresh Object URL.
 * Returns null if the video is not found.
 * @param {string} id
 * @returns {Promise<string|null>} Object URL or null
 */
export async function getVideoUrl(id) {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      // 1. Try uploaded videos store
      const tx = db.transaction([STORE_NAME, DOWNLOADS_STORE], 'readonly');
      const uploadReq = tx.objectStore(STORE_NAME).get(id);

      uploadReq.onsuccess = () => {
        if (uploadReq.result?.blob) {
          resolve(URL.createObjectURL(uploadReq.result.blob));
          return;
        }

        // 2. Fallback to offline downloads store
        const downloadReq = tx.objectStore(DOWNLOADS_STORE).get(id);
        downloadReq.onsuccess = () => {
          if (downloadReq.result?.blob) {
            resolve(URL.createObjectURL(downloadReq.result.blob));
          } else {
            resolve(null);
          }
        };
        downloadReq.onerror = () => resolve(null);
      };

      uploadReq.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export function uploadVideoFile(id, file, onProgress = () => {}) {
  if (!APP_CONFIG.videoUploadUrl) return Promise.resolve(null);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('videoId', id);
    formData.append('video', file, file.name);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300 && data.url) {
          resolve(data.url);
        } else {
          reject(new Error(data.message || data.error || `Upload failed (${xhr.status})`));
        }
      } catch {
        reject(new Error('Upload server returned an invalid response.'));
      }
    };
    xhr.onerror = () => reject(new Error('Could not reach the video upload server.'));
    xhr.onabort = () => reject(new Error('Video upload was cancelled.'));

    xhr.open('POST', APP_CONFIG.videoUploadUrl);
    const token = localStorage.getItem('oneplay_auth_token');
    if (token) xhr.setRequestHeader('Authorization', 'Bearer ' + token);
    xhr.send(formData);
  });
}

/**
 * Delete an uploaded video file from IndexedDB.
 * @param {string} id
 */
export async function deleteVideoFile(id) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // silent
  }
}

// ─── Offline Video Downloads API (PWA / Offline playback) ─────────

/**
 * Download a video file with progress and persist it in IndexedDB for offline playback.
 * @param {object} video Video metadata object
 * @param {function} onProgress Callback receiving percentage (0-100)
 * @returns {Promise<object>} Record info
 */
export function downloadOfflineVideo(video, onProgress = () => {}) {
  // Use direct downloadable MP4 or videoUrl
  const sourceUrl = video.downloadUrl || video.videoUrl;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', sourceUrl);
    xhr.responseType = 'blob';

    xhr.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(percent);
      }
    };

    xhr.onload = async () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const blob = xhr.response;
        try {
          const db = await openDB();
          const tx = db.transaction(DOWNLOADS_STORE, 'readwrite');
          const record = {
            id: video.id,
            blob,
            video: {
              ...video,
              isOfflineReady: true,
            },
            size: blob.size || 0,
            downloadedAt: new Date().toISOString(),
          };

          tx.objectStore(DOWNLOADS_STORE).put(record);

          tx.oncomplete = () => {
            window.dispatchEvent(
              new CustomEvent('oneplay_download_changed', {
                detail: { videoId: video.id, action: 'added' },
              })
            );
            resolve(record);
          };

          tx.onerror = () => reject(tx.error);
        } catch (err) {
          reject(err);
        }
      } else {
        reject(new Error(`Download failed with status: ${xhr.status}`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during video download. Check your connection.'));
    xhr.onabort = () => reject(new Error('Download cancelled.'));
    xhr.send();
  });
}

/**
 * Check if a specific video is downloaded and available offline.
 * @param {string} id
 * @returns {Promise<boolean>}
 */
export async function isDownloaded(id) {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(DOWNLOADS_STORE, 'readonly');
      const req = tx.objectStore(DOWNLOADS_STORE).get(id);
      req.onsuccess = () => resolve(!!req.result);
      req.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

/**
 * Retrieve all offline downloaded videos with metadata and size.
 * @returns {Promise<Array>}
 */
export async function getDownloadedVideos() {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(DOWNLOADS_STORE, 'readonly');
      const req = tx.objectStore(DOWNLOADS_STORE).getAll();
      req.onsuccess = () => {
        const list = (req.result || []).map((record) => ({
          ...record.video,
          fileSize: record.size,
          downloadedAt: record.downloadedAt,
          isOfflineReady: true,
        }));
        resolve(list);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

/**
 * Get an offline Blob Object URL for a downloaded video.
 * @param {string} id
 * @returns {Promise<string|null>}
 */
export async function getOfflineBlobUrl(id) {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(DOWNLOADS_STORE, 'readonly');
      const req = tx.objectStore(DOWNLOADS_STORE).get(id);
      req.onsuccess = () => {
        if (req.result?.blob) {
          resolve(URL.createObjectURL(req.result.blob));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

/**
 * Delete a downloaded video from IndexedDB.
 * @param {string} id
 */
export async function deleteDownloadedVideo(id) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DOWNLOADS_STORE, 'readwrite');
      tx.objectStore(DOWNLOADS_STORE).delete(id);
      tx.oncomplete = () => {
        window.dispatchEvent(
          new CustomEvent('oneplay_download_changed', {
            detail: { videoId: id, action: 'removed' },
          })
        );
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // silent
  }
}
