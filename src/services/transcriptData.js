/**
 * OnePlay Video Transcripts Service
 * Provides line-by-line interactive dialogue transcripts with timestamps.
 */

export const mockTranscripts = {
  v1: [
    { id: 't1_1', start: 0, end: 8, text: 'Welcome to OnePlay! Today we are engineering a next-generation video streaming platform from scratch.' },
    { id: 't1_2', start: 8, end: 24, text: 'First, let’s understand how adaptive bitrate streaming works using HLS and manifest playlists.' },
    { id: 't1_3', start: 24, end: 42, text: 'We will configure Node.js and HTTP 206 Partial Content range requests for instant scrubbing.' },
    { id: 't1_4', start: 42, end: 68, text: 'Notice how the seek bar responds instantly when dragging back and forth with zero latency.' },
    { id: 't1_5', start: 68, end: 95, text: 'Next up is offline playback using IndexedDB blobs, allowing users to watch without an internet connection.' },
    { id: 't1_6', start: 95, end: 130, text: 'We also built dark mode aesthetics, ambient canvas lighting, and interactive YouTube Studio analytics.' },
    { id: 't1_7', start: 130, end: 175, text: 'Let’s look at the database schema design in MongoDB for users, channels, comments, and playlists.' },
    { id: 't1_8', start: 175, end: 220, text: 'Make sure to subscribe to TechCraft Studio and leave your thoughts in the comments below!' },
  ],
  v2: [
    { id: 't2_1', start: 0, end: 15, text: 'Cyberpunk 2077 Phantom Liberty 4K benchmark test running on an RTX 4090.' },
    { id: 't2_2', start: 15, end: 38, text: 'Full path tracing is active with DLSS 3.7 frame generation enabled in Dogtown.' },
    { id: 't2_3', start: 38, end: 65, text: 'Watch how neon reflections interact dynamically with puddles on the wet asphalt.' },
    { id: 't2_4', start: 65, end: 110, text: 'Average framerate is holding strong at 95 FPS even in heavy combat firefights.' },
    { id: 't2_5', start: 110, end: 160, text: 'Check out the detailed volumetric smoke and lighting shadows around the Black Market.' },
    { id: 't2_6', start: 160, end: 210, text: 'Drop a like if you want to see our full graphics settings breakdown in the next video!' },
  ],
  v3: [
    { id: 't3_1', start: 0, end: 20, text: '[Music] Relaxing ambient synthwave and lofi hip-hop mix begins.' },
    { id: 't3_2', start: 20, end: 50, text: 'Crafted for late night coding sessions, deep focus work, and study.' },
    { id: 't3_3', start: 50, end: 90, text: 'Smooth chill chords and gentle vinyl crackle to keep you in the flow zone.' },
    { id: 't3_4', start: 90, end: 140, text: 'Feel free to save this to your playlist or loop it using the player settings.' },
  ],
  v4: [
    { id: 't4_1', start: 0, end: 12, text: 'The year 2026 marks a massive turning point in autonomous software engineering agents.' },
    { id: 't4_2', start: 12, end: 32, text: 'Developers are shifting from writing repetitive boilerplate to orchestrating specialized AI agents.' },
    { id: 't4_3', start: 32, end: 58, text: 'Agentic loops with tools, MCP integrations, and terminal sandboxing execute full-stack code.' },
    { id: 't4_4', start: 58, end: 90, text: 'Let’s explore how the balance between developer guidance and machine execution is evolving.' },
    { id: 't4_5', start: 90, end: 130, text: 'Subscribe to Future Tech Horizons for more in-depth architectural breakdowns.' },
  ],
  v5: [
    { id: 't5_1', start: 0, end: 15, text: 'Across billions of light years, mankind searches for a new home among the stars.' },
    { id: 't5_2', start: 15, end: 40, text: 'Experience the breathtaking journey through deep space nebulae and unexplored alien worlds.' },
    { id: 't5_3', start: 40, end: 75, text: 'Shot in native 4K HDR with panoramic immersive surround audio.' },
    { id: 't5_4', start: 75, end: 120, text: 'In theaters and streaming worldwide on OnePlay CinemaScope.' },
  ],
  v6: [
    { id: 't6_1', start: 0, end: 15, text: 'Welcome to the complete React 19 architecture masterclass.' },
    { id: 't6_2', start: 15, end: 42, text: 'We will explore the new useActionState, useOptimistic, and useTransition hooks.' },
    { id: 't6_3', start: 42, end: 80, text: 'See how form submissions and async updates can be handled without manual loading states.' },
    { id: 't6_4', start: 80, end: 125, text: 'Best practices for high-performance UI rendering and server action data patterns.' },
  ]
};

/**
 * Returns the interactive transcript for a video, generating a sensible
 * fallback if no custom transcript is registered.
 */
export function getVideoTranscript(video) {
  if (!video) return [];
  if (mockTranscripts[video.id]) {
    return mockTranscripts[video.id];
  }

  // Generate realistic transcript lines based on video duration & metadata
  const totalDuration = video.duration || 120;
  const step = Math.max(12, Math.floor(totalDuration / 6));

  const generated = [
    {
      id: `gen_${video.id}_1`,
      start: 0,
      end: Math.min(step, totalDuration),
      text: `Welcome to "${video.title}" by ${video.channel?.name || 'Creator'}.`
    },
    {
      id: `gen_${video.id}_2`,
      start: Math.min(step, totalDuration),
      end: Math.min(step * 2, totalDuration),
      text: video.description?.slice(0, 90) || 'In this video, we explore core concepts and walkthrough details.'
    },
    {
      id: `gen_${video.id}_3`,
      start: Math.min(step * 2, totalDuration),
      end: Math.min(step * 3, totalDuration),
      text: `Covering topics under the #${video.category || 'General'} category with high quality streaming.`
    },
    {
      id: `gen_${video.id}_4`,
      start: Math.min(step * 3, totalDuration),
      end: Math.min(step * 4, totalDuration),
      text: 'Notice the crisp visual details and smooth low-latency playback powered by OnePlay.'
    },
    {
      id: `gen_${video.id}_5`,
      start: Math.min(step * 4, totalDuration),
      end: Math.min(step * 5, totalDuration),
      text: 'You can create clips, share with friends, or download for offline viewing.'
    },
    {
      id: `gen_${video.id}_6`,
      start: Math.min(step * 5, totalDuration),
      end: totalDuration,
      text: `Thanks for watching! Don't forget to like and subscribe to ${video.channel?.name || 'this channel'}.`
    }
  ];

  return generated;
}

