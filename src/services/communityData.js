/**
 * Community Tab Posts & Polls Service
 * Handles seeded posts, creator post publishing, interactive poll voting, and likes with localStorage persistence.
 */

const STORAGE_KEY_POSTS = 'oneplay_community_posts';
const STORAGE_KEY_VOTES = 'oneplay_community_votes';
const STORAGE_KEY_LIKES = 'oneplay_community_liked_posts';

const INITIAL_POSTS = [
  {
    id: 'post_techcraft_1',
    channelId: 'TechCraft Studio',
    channelName: 'TechCraft Studio',
    channelAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    verified: true,
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(), // 1 day ago
    text: 'What topic should we deep-dive into in our next comprehensive masterclass series? Cast your votes below and let me know why in the comments! 👇',
    poll: {
      question: 'Next Masterclass Series Topic:',
      options: [
        { id: 'opt_1', text: 'React 19 Server Components & Optimistic UI', votes: 420 },
        { id: 'opt_2', text: 'High-performance WebAssembly with Rust', votes: 185 },
        { id: 'opt_3', text: 'Building Realtime WebRTC Video Apps', votes: 310 },
        { id: 'opt_4', text: 'Modern Full-Stack Microservices Architecture', votes: 145 },
      ],
      totalVotes: 1060,
    },
    likes: 342,
    commentsCount: 56,
  },
  {
    id: 'post_techcraft_2',
    channelId: 'TechCraft Studio',
    channelName: 'TechCraft Studio',
    channelAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    verified: true,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(), // 3 days ago
    text: 'Just wrapped up filming the advanced system architecture series! Big thanks to everyone who shared feedback on the initial outline. Sneak peek of the code editor below! 🚀',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80',
    likes: 512,
    commentsCount: 38,
  },
  {
    id: 'post_apex_1',
    channelId: 'Apex Gaming',
    channelName: 'Apex Gaming',
    channelAvatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=100&auto=format&fit=crop&q=80',
    verified: true,
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
    text: 'Saturday Night Livestream setup ready! Which game are we tearing through this weekend? Drop your votes!',
    poll: {
      question: 'Saturday Night Game Choice:',
      options: [
        { id: 'opt_apex_1', text: 'Cyberpunk 2077 Night City Ray-Tracing Ultra', votes: 620 },
        { id: 'opt_apex_2', text: 'Elden Ring Shadow of the Erdtree Boss Rush', votes: 480 },
        { id: 'opt_apex_3', text: 'Valorant Community Custom 5v5s', votes: 210 },
      ],
      totalVotes: 1310,
    },
    likes: 890,
    commentsCount: 124,
  },
  {
    id: 'post_cinemascope_1',
    channelId: 'CinemaScope Studios',
    channelName: 'CinemaScope Studios',
    channelAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    verified: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    text: 'Color grading and Dolby Atmos sound mix finalized for Interstellar Odyssey! Here is a direct still from the 4K HDR master. Premiering worldwide this Friday! 🌌✨',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
    likes: 1420,
    commentsCount: 98,
  },
  {
    id: 'post_mychannel_1',
    channelId: 'my-channel',
    channelName: 'Atul Sharma',
    channelAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    verified: true,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    text: 'Welcome to my official channel on OnePlay! What kind of tutorials and tech experiments would you love to see most?',
    poll: {
      question: 'Which videos would you like to see next?',
      options: [
        { id: 'opt_my_1', text: 'Advanced Full-Stack Engineering & System Design', votes: 85 },
        { id: 'opt_my_2', text: 'AI Agents & Automation in Production', votes: 112 },
        { id: 'opt_my_3', text: 'Modern Frontend Architecture & Animations', votes: 54 },
      ],
      totalVotes: 251,
    },
    likes: 135,
    commentsCount: 22,
  },
];

function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.warn(`Failed to write to localStorage for ${key}`, e);
  }
}

export function getAllCommunityPosts() {
  const customPosts = safeGet(STORAGE_KEY_POSTS, []);
  // Combine custom posts first, then defaults (avoiding duplicate IDs)
  const existingIds = new Set(customPosts.map((p) => p.id));
  const merged = [...customPosts, ...INITIAL_POSTS.filter((p) => !existingIds.has(p.id))];
  return merged;
}

export function getChannelCommunityPosts(channelIdentifier) {
  if (!channelIdentifier) return [];
  const all = getAllCommunityPosts();
  const searchKey = String(channelIdentifier).toLowerCase().trim();

  return all.filter((post) => {
    const byId = post.channelId && post.channelId.toLowerCase() === searchKey;
    const byName = post.channelName && post.channelName.toLowerCase() === searchKey;
    const isMy =
      (searchKey === 'my-channel' || searchKey === '@atulsharma' || searchKey === 'atul sharma') &&
      (post.channelId === 'my-channel' || post.channelName === 'Atul Sharma');
    return byId || byName || isMy;
  });
}

export function createCommunityPost({
  channelId,
  channelName,
  channelAvatar,
  text,
  imageUrl = null,
  poll = null,
}) {
  const newPost = {
    id: `post_${Date.now()}`,
    channelId,
    channelName,
    channelAvatar,
    verified: true,
    createdAt: new Date().toISOString(),
    text: text.trim(),
    imageUrl: imageUrl?.trim() || null,
    poll: poll
      ? {
          question: poll.question.trim(),
          options: poll.options
            .filter((opt) => opt.trim().length > 0)
            .map((opt, index) => ({
              id: `opt_${Date.now()}_${index}`,
              text: opt.trim(),
              votes: 0,
            })),
          totalVotes: 0,
        }
      : null,
    likes: 0,
    commentsCount: 0,
  };

  const currentCustom = safeGet(STORAGE_KEY_POSTS, []);
  const updated = [newPost, ...currentCustom];
  safeSet(STORAGE_KEY_POSTS, updated);
  return newPost;
}

export function getUserVotes() {
  return safeGet(STORAGE_KEY_VOTES, {});
}

export function getUserPostVote(postId) {
  const votes = getUserVotes();
  return votes[postId] || null;
}

export function voteCommunityPoll(postId, optionId) {
  const votes = getUserVotes();
  if (votes[postId]) {
    // Already voted
    return { success: false, message: 'Already voted on this poll' };
  }

  const all = getAllCommunityPosts();
  const post = all.find((p) => p.id === postId);
  if (!post || !post.poll) return { success: false };

  const opt = post.poll.options.find((o) => o.id === optionId);
  if (!opt) return { success: false };

  opt.votes += 1;
  post.poll.totalVotes += 1;

  // Persist updated post into custom posts
  const customPosts = safeGet(STORAGE_KEY_POSTS, []);
  const existingIndex = customPosts.findIndex((p) => p.id === postId);
  if (existingIndex >= 0) {
    customPosts[existingIndex] = post;
    safeSet(STORAGE_KEY_POSTS, customPosts);
  } else {
    // If it was in INITIAL_POSTS, save modified copy to customPosts
    safeSet(STORAGE_KEY_POSTS, [post, ...customPosts]);
  }

  // Record user vote
  votes[postId] = optionId;
  safeSet(STORAGE_KEY_VOTES, votes);

  return { success: true, post, votedOptionId: optionId };
}

export function getLikedPostIds() {
  return safeGet(STORAGE_KEY_LIKES, []);
}

export function toggleLikeCommunityPost(postId) {
  const liked = new Set(getLikedPostIds());
  const isLiked = liked.has(postId);

  const all = getAllCommunityPosts();
  const post = all.find((p) => p.id === postId);
  if (!post) return { success: false };

  if (isLiked) {
    liked.delete(postId);
    post.likes = Math.max(0, post.likes - 1);
  } else {
    liked.add(postId);
    post.likes += 1;
  }

  safeSet(STORAGE_KEY_LIKES, Array.from(liked));

  const customPosts = safeGet(STORAGE_KEY_POSTS, []);
  const idx = customPosts.findIndex((p) => p.id === postId);
  if (idx >= 0) {
    customPosts[idx] = post;
    safeSet(STORAGE_KEY_POSTS, customPosts);
  } else {
    safeSet(STORAGE_KEY_POSTS, [post, ...customPosts]);
  }

  return { success: true, isLiked: !isLiked, likesCount: post.likes };
}

