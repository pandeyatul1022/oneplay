/**
 * Safe localStorage JSON helpers and shape validators.
 */

export function safeRemoveItem(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn(`Unable to remove localStorage key "${key}":`, error);
  }
}

export function safeParseJSON(key, fallback, isValid = () => true) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    const parsed = JSON.parse(raw);
    if (!isValid(parsed)) {
      throw new Error(`Invalid JSON shape in localStorage key "${key}"`);
    }
    return parsed;
  } catch (error) {
    console.warn(`Corrupted localStorage key "${key}", resetting to default:`, error);
    safeRemoveItem(key);
    return fallback;
  }
}

export function safeSetJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Unable to persist localStorage key "${key}":`, error);
    return false;
  }
}

export const isArray = (value) => Array.isArray(value);
export const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export const isStringArray = (value) => isArray(value) && value.every((item) => typeof item === 'string');
export const isVideoArray = (value) =>
  isArray(value) && value.every((item) => item && typeof item === 'object' && typeof item.id === 'string');
export const isPlaylistArray = (value) =>
  isArray(value) &&
  value.every(
    (item) =>
      item &&
      typeof item === 'object' &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      isArray(item.videos)
  );
