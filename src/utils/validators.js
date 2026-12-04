export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

export function validateVideoTitle(title) {
  return typeof title === 'string' && title.trim().length >= 3 && title.trim().length <= 100;
}

/** Accepted video MIME types for upload */
export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
];

/** Max upload size in bytes (default 500 MB) */
export const MAX_VIDEO_SIZE_BYTES = 500 * 1024 * 1024;

/**
 * Validate a video file for upload.
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateVideoFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select a video file.' };
  }
  if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Unsupported format "${file.type || 'unknown'}". Use MP4, WebM, OGG, or MOV.`,
    };
  }
  if (file.size > MAX_VIDEO_SIZE_BYTES) {
    const limitMB = Math.round(MAX_VIDEO_SIZE_BYTES / (1024 * 1024));
    const fileMB = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File is too large (${fileMB} MB). Maximum allowed is ${limitMB} MB.`,
    };
  }
  return { valid: true };
}

/**
 * Validate a thumbnail URL — must be https or a data: URI.
 * Empty strings are valid (auto-generated thumbnails).
 */
export function validateThumbnailUrl(url) {
  if (!url || !url.trim()) return { valid: true };
  const trimmed = url.trim();
  if (trimmed.startsWith('data:image/')) return { valid: true };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { valid: false, error: 'Thumbnail URL must use HTTPS.' };
    }
    return { valid: true };
  } catch {
    return { valid: false, error: 'Invalid thumbnail URL.' };
  }
}
