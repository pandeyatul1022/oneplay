/**
 * Parses timestamps and chapter titles from video description text.
 * Matches formats like:
 *   0:00 Introduction
 *   01:45 Setting up the project
 *   1:15:30 Final Architecture & Wrap Up
 *   00:00 - Introduction
 */

export function parseTimeToSeconds(timeStr) {
  if (!timeStr) return 0;
  const parts = timeStr.trim().split(':').map(Number);
  if (parts.some(isNaN)) return 0;

  if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return hours * 3600 + minutes * 60 + seconds;
  }
  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return minutes * 60 + seconds;
  }
  return 0;
}

export function parseDescriptionChapters(description, duration = 0) {
  if (!description || typeof description !== 'string') return [];

  const lines = description.split(/\r?\n/);
  const chapters = [];

  // Regex to match timestamp at beginning of line or preceded by dash/bullet
  // Examples: "0:00 Intro", "00:00 - Intro", "(01:23) Deep dive", "2:30:00 Conclusion"
  const timestampRegex = /(?:^|\s|\()(\d{1,2}:\d{2}(?::\d{2})?)\)?(?:\s*[-–—:]\s*|\s+)(.+)$/i;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const match = trimmed.match(timestampRegex);
    if (match) {
      const timeStr = match[1];
      const rawTitle = match[2].trim().replace(/^[-–—:]\s*/, '');
      const title = rawTitle.replace(/(?:#\w+\s*)+$/, '').trim();
      const start = parseTimeToSeconds(timeStr);

      if (Number.isFinite(start)) {
        chapters.push({
          start,
          title: title || `Chapter at ${timeStr}`,
          timeStr,
        });
      }
    }
  }

  // Deduplicate and sort by start time
  const sorted = chapters.sort((a, b) => a.start - b.start);
  const unique = [];
  const seenTimes = new Set();

  for (const ch of sorted) {
    if (!seenTimes.has(ch.start)) {
      seenTimes.add(ch.start);
      unique.push(ch);
    }
  }

  // If first chapter doesn't start at 0, prepend 0:00 Intro if there are other chapters
  if (unique.length > 0 && unique[0].start > 0) {
    unique.unshift({
      start: 0,
      title: 'Introduction',
      timeStr: '0:00',
    });
  }

  // Only consider valid if at least 2 chapters exist
  return unique.length >= 2 ? unique : [];
}

