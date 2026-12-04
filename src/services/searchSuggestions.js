/**
 * OnePlay Intelligent Search Suggestions Engine
 * ─────────────────────────────────────────────────────────────────
 * Generates ultra-fast, responsive autocomplete suggestions based on:
 *   1. User Search History (highest priority)
 *   2. Short Search Queries & Extracted Video Topic Phrases
 *   3. Creator Channel Names
 *   4. Video Categories
 *   5. Full Video Titles (mock + user uploaded)
 *
 * Supports multi-token search, word-boundary matches, fuzzy substring
 * matches, relevance scoring, and safe text highlighting.
 * ─────────────────────────────────────────────────────────────────
 */

import { mockVideos } from './mockData.js';
import { VIDEO_CATEGORIES } from '../constants/categories.js';

// Curated high-frequency YouTube & streaming search queries & phrases
const CURATED_SEARCH_PHRASES = [
  // Coding & Web Development
  'react 19 complete guide',
  'react 19 tutorial',
  'react 19 server actions',
  'react 19 hooks tutorial',
  'react 19 architecture',
  'react 19 vs react 18',
  'react full course 2026',
  'react router tutorial',
  'next js 15 app router',
  'next js full course',
  'javascript async await',
  'javascript interview questions',
  'typescript roadmap 2026',
  'typescript complete tutorial',
  'tailwind css components',
  'css grid and flexbox',
  'web development full stack',
  'web development roadmap',
  'building ai video platform',
  'node js microservices',
  'python for beginners',
  'python machine learning',

  // Gaming
  'cyberpunk 2077',
  'cyberpunk 2077 rtx 4090',
  'cyberpunk 2077 phantom liberty',
  'cyberpunk 2077 ray tracing',
  'cyberpunk 2077 gameplay 4k',
  'unreal engine 5 5 lighting',
  'unreal engine photoreal',
  'gta 6 trailer breakdown',
  'gta 6 gameplay leak',
  'minecraft rtx shaders 4k',
  'valorant highlights',
  'elden ring dlc boss fight',
  'gaming benchmark 2026',

  // AI & Technology
  'ai video platform from scratch',
  'autonomous coding agents 2026',
  'ai coding assistant',
  'future of ai software engineering',
  'deepseek ai vs gpt 5',
  'claude 3 7 coding test',
  'machine learning course',
  'quantum computing explained',
  'tech news 2026',

  // Music & Lofi
  'lofi chill beats',
  'lofi beats to code to',
  'lofi beats to relax to',
  'lofi deep focus music',
  'midnight beats synthwave',
  'deep focus study music 24 7',
  'ambient music for developers',
  'chill synthwave mix 2026',

  // Movies & Media
  'interstellar odyssey trailer',
  'interstellar 4k hdr official trailer',
  'interstellar soundtrack ambient',
  'dune part 2 4k imax',
  'cinematic trailer 4k',
  'sci fi short films 4k',

  // Live Streams
  'oneplay gaming fest live',
  'live grand finals 2026',
  'live coding session',
  'live stream 1080p 60fps',
];

/**
 * Normalizes a string: removes punctuation/special characters and extra whitespace.
 */
function normalize(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Calculates a relevance score for a candidate string given a query.
 * Returns 0 if there is no match.
 */
function calculateRelevance(candidate, rawQuery, tokens) {
  const normCandidate = normalize(candidate);
  const normQuery = normalize(rawQuery);

  if (!normCandidate || !normQuery) return 0;

  // 1. Exact match
  if (normCandidate === normQuery) {
    return 200;
  }

  let score = 0;

  // 2. Starts with the exact query
  if (normCandidate.startsWith(normQuery)) {
    score += 120;
  }
  // 3. Candidate has a word that starts with the query
  else if (normCandidate.includes(` ${normQuery}`) || normCandidate.startsWith(normQuery)) {
    score += 90;
  }
  // 4. Candidate contains query substring
  else if (normCandidate.includes(normQuery)) {
    score += 60;
  }

  // 5. Multi-token scoring (check how many tokens match anywhere in candidate)
  let matchedTokens = 0;
  for (const token of tokens) {
    if (token.length > 0 && normCandidate.includes(token)) {
      matchedTokens++;
      if (normCandidate.startsWith(token) || normCandidate.includes(` ${token}`)) {
        score += 20; // word-boundary start
      } else {
        score += 10; // substring match
      }
    }
  }

  // If multi-word query and not all tokens matched, penalize or reject
  if (tokens.length > 1) {
    if (matchedTokens === tokens.length) {
      score += 40; // All words present bonus
    } else if (matchedTokens === 0) {
      return 0; // No words match at all
    }
  }

  // Short candidate bonus (prefer concise, punchy search queries like "react 19" over 120-char sentences)
  if (candidate.length < 40) {
    score += 15;
  }

  return score;
}

/**
 * Generates autocomplete suggestions for a given search query.
 *
 * @param {string} rawQuery
 * @param {object} options
 * @param {string[]} options.searchHistory
 * @param {object[]} options.userVideos
 * @param {number} options.limit
 * @returns {Array<{ text: string, type: 'history'|'channel'|'category'|'query'|'video', channel?: object, score: number }>}
 */
export function getSearchSuggestions(rawQuery, { searchHistory = [], userVideos = [], limit = 8 } = {}) {
  const query = rawQuery?.trim() || '';

  // When query is empty, show user's recent searches
  if (!query) {
    return searchHistory.slice(0, 6).map((item) => ({
      text: item,
      type: 'history',
      score: 100,
    }));
  }

  const normQuery = normalize(query);
  const tokens = normQuery.split(' ').filter(Boolean);

  const allVideos = [...userVideos, ...mockVideos];
  const candidatesMap = new Map();

  // Helper to register candidate if score > 0
  const addCandidate = (text, type, extra = {}) => {
    if (!text || typeof text !== 'string') return;
    const cleanText = text.trim();
    const key = normalize(cleanText);
    if (!key) return;

    const baseScore = calculateRelevance(cleanText, normQuery, tokens);
    if (baseScore <= 0) return;

    // Apply type weight modifiers
    let finalScore = baseScore;
    if (type === 'history') finalScore += 30; // Prioritize history
    if (type === 'channel') finalScore += 20; // Channels are high intent
    if (type === 'category') finalScore += 15; // Category navigation

    if (!candidatesMap.has(key) || candidatesMap.get(key).score < finalScore) {
      candidatesMap.set(key, {
        text: cleanText,
        type,
        score: finalScore,
        ...extra,
      });
    }
  };

  // 1. Search History items
  searchHistory.forEach((item) => {
    addCandidate(item, 'history');
  });

  // 2. Channel Names
  const channelMap = new Map();
  allVideos.forEach((v) => {
    if (v.channel?.name) {
      channelMap.set(v.channel.name, v.channel);
    }
  });
  channelMap.forEach((channelObj, channelName) => {
    addCandidate(channelName, 'channel', { channel: channelObj });
  });

  // 3. Categories
  VIDEO_CATEGORIES.forEach((cat) => {
    if (cat === 'All') return;
    addCandidate(cat, 'category');
  });

  // 4. Curated Common Search Phrases
  CURATED_SEARCH_PHRASES.forEach((phrase) => {
    addCandidate(phrase, 'query');
  });

  // 5. Video Titles & Extracted Sub-phrases
  allVideos.forEach((video) => {
    addCandidate(video.title, 'video');

    // Extract short sub-phrases from video title if separated by hyphens or colons
    if (video.title.includes(':') || video.title.includes('-')) {
      const parts = video.title.split(/[:\-–—|]/).map((p) => p.trim()).filter((p) => p.length > 5);
      parts.forEach((part) => addCandidate(part, 'query'));
    }
  });

  // Sort by score descending and return top suggestions
  return Array.from(candidatesMap.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Splits text into segments with `isMatch` boolean flag for safe, rich rendering.
 * Always returns an Array<{ text: string, isMatch: boolean }>.
 */
export function getHighlightedSegments(text = '', query = '') {
  if (!text) return [];
  const cleanQuery = query?.trim() || '';
  if (!cleanQuery) {
    return [{ text, isMatch: false }];
  }

  const keywords = cleanQuery
    .split(/\s+/)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  if (keywords.length === 0) {
    return [{ text, isMatch: false }];
  }

  // Escape regex specials
  const escaped = keywords.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');

  const parts = text.split(regex);
  return parts
    .filter((part) => part && part.length > 0)
    .map((part) => ({
      text: part,
      isMatch: regex.test(part),
    }));
}
