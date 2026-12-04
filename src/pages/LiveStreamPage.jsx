import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Users,
  ThumbsUp,
  Share2,
  Send,
  MessageSquare,
  Radio,
  Flame,
  CheckCircle2,
  Sparkles,
  Gamepad2,
  Code,
  Music,
  Rocket
} from 'lucide-react';
import { Player } from '../features/video-player/index.js';
import { useApp } from '../store/AppContext.jsx';
import './LiveStreamPage.css';

const LIVE_STREAMS = [
  {
    id: 'live-1',
    title: 'OnePlay Gaming Fest: Live Grand Finals 2026 [4K 60FPS]',
    category: 'Gaming',
    streamUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
    poster: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80',
    viewers: 3420,
    likes: 12800,
    channel: {
      name: 'Apex Esports',
      avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=100&auto=format&fit=crop&q=80',
      subscribers: '1.4M',
      verified: true
    },
    chatPool: [
      { user: 'Viper99', text: 'POGGERS what a clutch round! 🔥' },
      { user: 'NeonSniper', text: 'Apex taking the trophy today for sure!' },
      { user: 'Sammy', text: '1080p 60fps stream is buttery smooth on OnePlay' },
      { user: 'PixelGamer', text: 'GG WP both teams played out of their minds!' },
      { user: 'CyberBlade', text: 'That headshot through smoke was unreal 🤯' }
    ]
  },
  {
    id: 'live-2',
    title: '🔴 Building Autonomous AI Coding Agents with React 19 & Python [Live]',
    category: 'Coding',
    streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    poster: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    viewers: 1840,
    likes: 6430,
    channel: {
      name: 'TechCraft Studio',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      subscribers: '850K',
      verified: true
    },
    chatPool: [
      { user: 'DevRohan', text: 'Are you using tool-calling or raw API prompts?' },
      { user: 'CodeNinja', text: 'React 19 compiler eliminates so much boilerplate!' },
      { user: 'AnyaDev', text: 'Greetings from Berlin! Love the OnePlay dark theme 💻' },
      { user: 'PyCoder', text: 'Can you show how the memory context persistence works?' },
      { user: 'FrontendPro', text: 'Subscribed! Best live coding walkthrough on OnePlay' }
    ]
  },
  {
    id: 'live-3',
    title: '☕ 24/7 Lofi Chillhop Radio - Relaxing Beats to Study / Code To',
    category: 'Music',
    streamUrl: 'https://cph-p2p-msl.akamaized.net/hls/live/2000341/test/master.m3u8',
    poster: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
    viewers: 8920,
    likes: 45200,
    channel: {
      name: 'Midnight Beats',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      subscribers: '980K',
      verified: true
    },
    chatPool: [
      { user: 'StudyVibes', text: 'Listening while preparing for finals. So calming ✨' },
      { user: 'MidnightHacker', text: '3 AM coding session fuel right here 🎧' },
      { user: 'LofiLover', text: 'The vinyl crackle and rain in background is perfect' },
      { user: 'Samir', text: 'What is this current track ID? Absolutely love it' },
      { user: 'ZenMaster', text: 'Sending peace and focus to everyone in chat 🌸' }
    ]
  },
  {
    id: 'live-4',
    title: '🚀 NASA Artemis Moon Mission Live Launch Broadcast [Official 4K]',
    category: 'Tech & Science',
    streamUrl: 'https://media.w3.org/2010/05/sintel/trailer_hd.mp4',
    poster: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
    viewers: 14500,
    likes: 88300,
    channel: {
      name: 'CosmosDaily',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      subscribers: '1.1M',
      verified: true
    },
    chatPool: [
      { user: 'AstroGeek', text: 'T-minus 5 minutes! All systems are GO! 🚀' },
      { user: 'StarGazer', text: 'History unfolding right before our eyes' },
      { user: 'OrionExplorer', text: 'Godspeed to the brave crew on board!' },
      { user: 'CosmicRay', text: '4K telemetry camera feed looks unbelievable' },
      { user: 'NeilArmstrongFan', text: 'To the Moon and beyond! 🌕' }
    ]
  },
  {
    id: 'live-5',
    title: '⚔️ Elden Ring DLC: Shadow of the Erdtree Any% No-Hit Speedrun',
    category: 'Gaming',
    streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    poster: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=80',
    viewers: 2750,
    likes: 9800,
    channel: {
      name: 'SpeedrunCentral',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      subscribers: '620K',
      verified: false
    },
    chatPool: [
      { user: 'SoulsVet', text: 'That roll iframe was millimeter perfect 🤯' },
      { user: 'BossSlayer', text: 'On pace for World Record if he clears Messmer!' },
      { user: 'Tarnished99', text: 'Heart rate monitor must be 160+ bpm right now' },
      { user: 'EldenRingGod', text: 'Sub 35 minute pace, don’t choke!' },
      { user: 'MaleniaBlade', text: 'Hands are sweating just watching this 🙌' }
    ]
  }
];

const CATEGORIES = [
  { id: 'all', label: 'All Streams', icon: Radio },
  { id: 'gaming', label: 'Gaming', icon: Gamepad2 },
  { id: 'coding', label: 'Coding', icon: Code },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'tech', label: 'Tech & Science', icon: Rocket }
];

function LiveStreamPage() {
  const { subscribedChannels = [], toggleSubscribe: globalToggleSubscribe, showToast } = useApp();

  const [activeCategory, setActiveCategory] = useState('all');
  const [activeStreamId, setActiveStreamId] = useState('live-1');

  const activeStream = useMemo(() => {
    return LIVE_STREAMS.find((s) => s.id === activeStreamId) || LIVE_STREAMS[0];
  }, [activeStreamId]);

  // Viewer count state per stream
  const [viewersMap, setViewersMap] = useState(() => {
    const map = {};
    LIVE_STREAMS.forEach((s) => {
      map[s.id] = s.viewers;
    });
    return map;
  });

  // Likes state per stream
  const [likesMap, setLikesMap] = useState(() => {
    const map = {};
    LIVE_STREAMS.forEach((s) => {
      map[s.id] = s.likes;
    });
    return map;
  });

  const [likedStreamMap, setLikedStreamMap] = useState({});

  // Chat messages per stream
  const [chatMap, setChatMap] = useState(() => {
    const map = {};
    LIVE_STREAMS.forEach((s) => {
      map[s.id] = s.chatPool.map((c, i) => ({
        id: `${s.id}_init_${i}`,
        user: c.user,
        text: c.text,
        time: `${(i + 1) * 30}s ago`
      }));
    });
    return map;
  });

  const [chatInput, setChatInput] = useState('');
  const chatBottomRef = useRef(null);

  // Auto scroll chat when active stream's messages change
  const currentMessages = chatMap[activeStream.id] || [];

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages.length]);

  // Periodic random chat simulator & viewer fluctuations for all streams
  useEffect(() => {
    const interval = setInterval(() => {
      // Fluctuating viewer count
      setViewersMap((prev) => {
        const next = { ...prev };
        LIVE_STREAMS.forEach((s) => {
          const delta = Math.floor(Math.random() * 9) - 4; // -4 to +4
          next[s.id] = Math.max(100, (next[s.id] || s.viewers) + delta);
        });
        return next;
      });

      // Inject simulated message to random stream
      const targetStream = LIVE_STREAMS[Math.floor(Math.random() * LIVE_STREAMS.length)];
      const randomChat = targetStream.chatPool[Math.floor(Math.random() * targetStream.chatPool.length)];

      const newMsg = {
        id: `sim_${Date.now()}_${Math.random()}`,
        user: randomChat.user,
        text: randomChat.text,
        time: 'Just now'
      };

      setChatMap((prev) => ({
        ...prev,
        [targetStream.id]: [...(prev[targetStream.id] || []).slice(-30), newMsg]
      }));
    }, 3800);

    return () => clearInterval(interval);
  }, []);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = {
      id: `usr_${Date.now()}`,
      user: 'You',
      text: chatInput.trim(),
      time: 'Just now',
      isMe: true
    };

    setChatMap((prev) => ({
      ...prev,
      [activeStream.id]: [...(prev[activeStream.id] || []), userMsg]
    }));
    setChatInput('');
  };

  const handleLike = () => {
    const hasLiked = !!likedStreamMap[activeStream.id];
    setLikedStreamMap((prev) => ({ ...prev, [activeStream.id]: !hasLiked }));
    setLikesMap((prev) => ({
      ...prev,
      [activeStream.id]: (prev[activeStream.id] || activeStream.likes) + (hasLiked ? -1 : 1)
    }));
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast('Live stream link copied to clipboard!', 'success');
  };

  const isSubscribed = subscribedChannels.includes(activeStream.channel.name);
  const handleToggleSub = () => {
    globalToggleSubscribe(activeStream.channel.name);
    showToast(isSubscribed ? `Unsubscribed from ${activeStream.channel.name}` : `Subscribed to ${activeStream.channel.name}!`, 'info');
  };

  // Filter streams by category
  const filteredStreams = useMemo(() => {
    if (activeCategory === 'all') return LIVE_STREAMS;
    return LIVE_STREAMS.filter((s) => s.category.toLowerCase().includes(activeCategory));
  }, [activeCategory]);

  const currentViewers = viewersMap[activeStream.id] || activeStream.viewers;
  const currentLikes = likesMap[activeStream.id] || activeStream.likes;
  const hasLiked = !!likedStreamMap[activeStream.id];

  return (
    <div className="live-hub animate-fadeIn">
      {/* Category Navigation Pills */}
      <div className="live-hub__nav">
        <div className="live-hub__nav-title">
          <Radio size={20} className="live-hub__pulse-icon" />
          <span>Live Streams Hub</span>
        </div>
        <div className="live-hub__tabs">
          {CATEGORIES.map((cat) => {
            const IconComp = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={`live-hub__tab ${isActive ? 'live-hub__tab--active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <IconComp size={15} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Broadcast & Chat Arena */}
      <div className="live-page">
        {/* Main Video & Stream Info Column */}
        <div className="live-main">
          <div className="live-player-container">
            <Player
              key={activeStream.id}
              src={activeStream.streamUrl}
              poster={activeStream.poster}
              title={activeStream.title}
              autoPlay={true}
            />
          </div>

          <div className="live-info-bar">
            <div className="live-badge-row">
              <span className="live-badge">
                <span className="live-badge__dot" />
                LIVE
              </span>
              <span className="live-viewers">
                <Users size={16} />
                {currentViewers.toLocaleString()} watching now
              </span>
              <span className="live-category-chip">
                {activeStream.category}
              </span>
            </div>

            <h1 className="live-title">{activeStream.title}</h1>

            <div className="live-actions-row">
              <div className="live-channel-block">
                <img
                  src={activeStream.channel.avatar}
                  alt={activeStream.channel.name}
                  className="live-channel-avatar"
                />
                <div className="live-channel-meta">
                  <div className="live-channel-name-row">
                    <span className="live-channel-name">{activeStream.channel.name}</span>
                    {activeStream.channel.verified && (
                      <CheckCircle2 size={14} className="live-channel-verified" />
                    )}
                  </div>
                  <span className="live-channel-subs">
                    {activeStream.channel.subscribers} subscribers
                  </span>
                </div>
                <button
                  type="button"
                  className={`live-sub-btn ${isSubscribed ? 'live-sub-btn--active' : ''}`}
                  onClick={handleToggleSub}
                >
                  {isSubscribed ? 'Subscribed' : 'Subscribe'}
                </button>
              </div>

              <div className="live-buttons">
                <button
                  type="button"
                  className={`live-btn ${hasLiked ? 'live-btn--active' : ''}`}
                  onClick={handleLike}
                >
                  <ThumbsUp size={18} fill={hasLiked ? 'currentColor' : 'none'} />
                  <span>{currentLikes.toLocaleString()}</span>
                </button>
                <button type="button" className="live-btn" onClick={handleShare}>
                  <Share2 size={18} />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Live Chat Panel */}
        <aside className="live-chat-panel">
          <div className="live-chat-header">
            <div className="live-chat-title">
              <MessageSquare size={18} color="var(--color-primary)" />
              <h3>Live Chat</h3>
            </div>
            <span className="live-chat-status">● Live</span>
          </div>

          <div className="live-chat-messages">
            {currentMessages.map((m) => (
              <div
                key={m.id}
                className={`live-chat-msg ${m.isMe ? 'live-chat-msg--me' : ''}`}
              >
                <span className={`live-chat-user ${m.isMe ? 'live-chat-user--me' : ''}`}>
                  {m.user}:
                </span>
                <span className="live-chat-text">{m.text}</span>
              </div>
            ))}
            <div ref={chatBottomRef} />
          </div>

          <form onSubmit={handleSendMessage} className="live-chat-form">
            <input
              type="text"
              className="live-chat-input"
              placeholder="Chat as You..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button type="submit" className="live-chat-send" aria-label="Send message">
              <Send size={16} />
            </button>
          </form>
        </aside>
      </div>

      {/* Other Live Streams Hub Shelf */}
      <div className="live-shelf">
        <div className="live-shelf__header">
          <div className="live-shelf__title-row">
            <Sparkles size={20} color="#ff334b" />
            <h2>More Live Streams Now</h2>
          </div>
          <span className="live-shelf__count">
            {filteredStreams.length} Active Streams
          </span>
        </div>

        <div className="live-shelf__grid">
          {filteredStreams.map((stream) => {
            const isCurrent = stream.id === activeStream.id;
            const viewers = viewersMap[stream.id] || stream.viewers;

            return (
              <div
                key={stream.id}
                className={`live-card ${isCurrent ? 'live-card--active' : ''}`}
                onClick={() => {
                  setActiveStreamId(stream.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <div className="live-card__thumb-wrap">
                  <img
                    src={stream.poster}
                    alt={stream.title}
                    className="live-card__thumb"
                    loading="lazy"
                  />
                  <div className="live-card__badge">
                    <span className="live-badge__dot" />
                    LIVE
                  </div>
                  <div className="live-card__viewers">
                    <Users size={12} />
                    <span>{viewers.toLocaleString()}</span>
                  </div>
                </div>

                <div className="live-card__info">
                  <img
                    src={stream.channel.avatar}
                    alt={stream.channel.name}
                    className="live-card__avatar"
                  />
                  <div className="live-card__meta">
                    <h3 className="live-card__title text-truncate-2" title={stream.title}>
                      {stream.title}
                    </h3>
                    <div className="live-card__channel">
                      <span>{stream.channel.name}</span>
                      {stream.channel.verified && (
                        <CheckCircle2 size={12} className="live-channel-verified" />
                      )}
                    </div>
                    <span className="live-card__category">{stream.category}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default LiveStreamPage;
