import { describe, it, expect } from 'vitest';
import { parseTimeToSeconds, parseDescriptionChapters } from './chapterParser.js';

describe('chapterParser', () => {
  describe('parseTimeToSeconds', () => {
    it('parses MM:SS format correctly', () => {
      expect(parseTimeToSeconds('0:00')).toBe(0);
      expect(parseTimeToSeconds('01:45')).toBe(105);
      expect(parseTimeToSeconds('12:30')).toBe(750);
    });

    it('parses HH:MM:SS format correctly', () => {
      expect(parseTimeToSeconds('1:00:00')).toBe(3600);
      expect(parseTimeToSeconds('1:15:30')).toBe(4530);
    });

    it('returns 0 for invalid or empty input', () => {
      expect(parseTimeToSeconds('')).toBe(0);
      expect(parseTimeToSeconds(null)).toBe(0);
      expect(parseTimeToSeconds('invalid')).toBe(0);
    });
  });

  describe('parseDescriptionChapters', () => {
    it('extracts chapters and strips trailing hashtags', () => {
      const desc = `
        TIMESTAMPS:
        0:00 - Introduction
        1:15 - Architecture Setup
        8:00 - Summary #coding #react
      `;
      const chapters = parseDescriptionChapters(desc, 600);
      expect(chapters).toHaveLength(3);
      expect(chapters[0]).toEqual({ start: 0, title: 'Introduction', timeStr: '0:00' });
      expect(chapters[1]).toEqual({ start: 75, title: 'Architecture Setup', timeStr: '1:15' });
      expect(chapters[2]).toEqual({ start: 480, title: 'Summary', timeStr: '8:00' });
    });

    it('returns empty array for empty or non-string description', () => {
      expect(parseDescriptionChapters('')).toEqual([]);
      expect(parseDescriptionChapters(null)).toEqual([]);
    });
  });
});
