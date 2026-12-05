export const mockVideos = [
  {
    id: 'v1',
    title: 'Building a Next-Gen AI Video Platform from Scratch',
    description: `Learn step-by-step how we engineered OnePlay with adaptive bitrate streaming, low-latency playback, and ultra-sleek dark aesthetics.

TIMESTAMPS:
0:00 - Introduction & Project Vision
1:15 - Architecture Setup & Vite Configuration
3:30 - Implementing HLS Custom Player
5:45 - State Management & Offline Storage
8:00 - Summary & Next Steps #coding #react`,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    previewUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    downloadUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    duration: 596,
    views: 1420500,
    likes: 89400,
    dislikes: 120,
    category: 'Coding',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    channel: {
      id: 'c1',
      name: 'TechCraft Studio',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      subscribers: 850000,
      verified: true,
    }
  },
  {
    id: 'v2',
    title: 'Cyberpunk 2077: Phantom Liberty 4K Ultra Ray Tracing Gameplay',
    description: `Maximum settings RTX 4090 benchmark testing Dogtown storyline with full path tracing and frame generation enabled.

TIMESTAMPS:
0:00 - Dogtown Opening Benchmark
2:10 - Path Tracing 4K Combat Performance
4:40 - DLSS 3.5 Frame Generation Stress Test
7:15 - Final FPS Summary & Verdict #gaming`,
    videoUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
    previewUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    downloadUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80',
    duration: 653,
    views: 890000,
    likes: 67200,
    dislikes: 310,
    category: 'Gaming',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    channel: {
      id: 'c2',
      name: 'Apex Gaming',
      avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=100&auto=format&fit=crop&q=80',
      subscribers: 1420000,
      verified: true,
    }
  },
  {
    id: 'v3',
    title: 'Lofi Chill Beats to Code / Relax To - 24/7 Deep Focus Music',
    description: `Ambient synthwave and lofi hip-hop mix crafted for developers, designers, and late night study sessions.

TIMESTAMPS:
0:00 - Midnight Starlight
1:05 - Neon Raindrops
2:10 - Cyber Coffee #music #lofi`,
    videoUrl: 'https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8',
    previewUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    downloadUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
    duration: 180,
    views: 3200000,
    likes: 215000,
    dislikes: 850,
    category: 'Music',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    channel: {
      id: 'c3',
      name: 'Midnight Beats',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      subscribers: 980000,
      verified: true,
    }
  },
  {
    id: 'v4',
    title: 'The Future of AI and Autonomous Coding Agents in 2026',
    description: `Deep dive into LLM advancements, agentic coding workflows, and how software engineering is evolving this decade.

TIMESTAMPS:
0:00 - Rise of Agentic Architecture
2:00 - Reasoning Models & Tool Calling
4:30 - Hands-on Autonomous Coding Demos #ai #future`,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    previewUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    downloadUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop&q=80',
    duration: 420,
    views: 520000,
    likes: 38400,
    dislikes: 90,
    category: 'Tech & AI',
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    channel: {
      id: 'c4',
      name: 'Future Tech Horizons',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      subscribers: 610000,
      verified: true,
    }
  },
  {
    id: 'v5',
    title: 'Interstellar Odyssey: Official Cinematic Trailer [4K HDR]',
    description: `Experience the breathtaking journey through deep space nebulae, wormholes, and unexplored alien planets.

TIMESTAMPS:
0:00 - Teaser: The Outer Veil
2:30 - Wormhole Launch Sequence
5:10 - Arrival at Planet Aethelgard #movie #trailer`,
    videoUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
    previewUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    downloadUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
    duration: 734,
    views: 4500000,
    likes: 380000,
    dislikes: 1200,
    category: 'Movies & Trailers',
    createdAt: new Date(Date.now() - 3600000 * 96).toISOString(),
    channel: {
      id: 'c5',
      name: 'CinemaScope Studios',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
      subscribers: 2850000,
      verified: true,
    }
  },
  {
    id: 'v6',
    title: 'React 19 Complete Architecture Guide - Server Actions & Hooks',
    description: `Master React 19 core mental model, useTransition, useActionState, useOptimistic, and high-performance UI patterns.

TIMESTAMPS:
0:00 - What's New in React 19
1:40 - useActionState & Server Actions
4:20 - Optimistic UI Updates with useOptimistic
7:10 - Form Status & Action Hooks
11:30 - Production Deployment & Best Practices #coding #webdev`,
    videoUrl: 'https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8',
    previewUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    downloadUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=80',
    duration: 890,
    views: 740000,
    likes: 54000,
    dislikes: 180,
    category: 'Web Development',
    createdAt: new Date(Date.now() - 3600000 * 120).toISOString(),
    channel: {
      id: 'c1',
      name: 'TechCraft Studio',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      subscribers: 850000,
      verified: true,
    }
  }
];

export const mockComments = [
  {
    id: 'cm1',
    videoId: 'v1',
    author: 'Alex River',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    text: 'OnePlay UI looks insanely clean! The dark mode styling and transition animations feel so smooth.',
    likes: 142,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'cm2',
    videoId: 'v1',
    author: 'Priya Sharma',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
    text: 'The architecture layout and modular structure is top-notch! Best streaming platform concept.',
    likes: 98,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'cm3',
    videoId: 'v1',
    author: 'David Chen',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80',
    text: 'Love the custom player controls. Very responsive seeking and great audio volume handling.',
    likes: 45,
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
  }
];
