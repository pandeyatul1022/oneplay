import { describe, it, expect, beforeEach } from 'vitest';
import {
  safeParseJSON,
  safeSetJSON,
  safeRemoveItem,
  isStringArray,
  isVideoArray,
} from './storage.js';

describe('storage helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves and parses valid JSON', () => {
    safeSetJSON('test_key', ['a', 'b']);
    expect(safeParseJSON('test_key', [], isStringArray)).toEqual(['a', 'b']);
  });

  it('resets corrupted JSON to fallback', () => {
    localStorage.setItem('bad_key', '{not-valid-json');
    expect(safeParseJSON('bad_key', ['default'])).toEqual(['default']);
    expect(localStorage.getItem('bad_key')).toBeNull();
  });

  it('validates video arrays properly', () => {
    expect(isVideoArray([{ id: 'v1', title: 'Test' }])).toBe(true);
    expect(isVideoArray([{ title: 'Missing id' }])).toBe(false);
    safeRemoveItem('non_existent');
  });
});
