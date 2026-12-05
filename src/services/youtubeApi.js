const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || '';
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

export function isYouTubeApiEnabled() {
  return Boolean(API_KEY && API_KEY.trim().length > 0);
}

/**
 * Parse ISO 8601 duration (e.g. "PT10M34S") into seconds.
 */
function parseIsoDuration(iso) {
  if (!iso) return 0;
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);
  return hours * 3600 + minutes * 60 + seconds;
}

function mapVideoItem(item) {
  const id = typeof item.id === 'string' ? item.id : item.id?.videoId;
  const snippet = item.snippet || {};
  const stats = item.statistics || {};
  const content = item.contentDetails || {};
  const thumb =
    snippet.thumbnails?.high?.url ||
    snippet.thumbnails?.medium?.url ||
    snippet.thumbnails?.default?.url ||
    '';

  return {
    id: `yt_${id}`,
    youtubeId: id,
    isYouTube: true,
    title: snippet.title || 'Untitled Video',
    description: snippet.description || '',
    videoUrl: '',
    thumbnail: thumb,
    duration: parseIsoDuration(content.duration),
    views: parseInt(stats.viewCount || '0', 10),
    likes: parseInt(stats.likeCount || '0', 10),
    dislikes: 0,
    category: 'YouTube',
    createdAt: snippet.publishedAt || new Date().toISOString(),
    channel: {
      id: `yt_ch_${snippet.channelId || id}`,
      name: snippet.channelTitle || 'Creator',
      avatar: thumb,
      subscribers: 0,
      verified: true,
    },
  };
}

export async function fetchYouTubeTrending(maxResults = 12) {
  if (!isYouTubeApiEnabled()) return [];
  try {
    const url = `${BASE_URL}/videos?part=snippet,contentDetails,statistics&chart=mostPopular&regionCode=IN&maxResults=${maxResults}&key=${encodeURIComponent(API_KEY)}`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.items) ? data.items.map(mapVideoItem) : [];
  } catch {
    return [];
  }
}

export async function searchYouTubeVideos(query, maxResults = 12) {
  if (!isYouTubeApiEnabled() || !query?.trim()) return [];
  try {
    const url = `${BASE_URL}/search?part=snippet&type=video&maxResults=${maxResults}&q=${encodeURIComponent(query.trim())}&key=${encodeURIComponent(API_KEY)}`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.items) ? data.items.map(mapVideoItem) : [];
  } catch {
    return [];
  }
}

export async function fetchYouTubeVideoById(youtubeId) {
  if (!isYouTubeApiEnabled() || !youtubeId) return null;
  try {
    const url = `${BASE_URL}/videos?part=snippet,contentDetails,statistics&id=${encodeURIComponent(youtubeId)}&key=${encodeURIComponent(API_KEY)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data.items) || data.items.length === 0) return null;
    return mapVideoItem(data.items[0]);
  } catch {
    return null;
  }
}
