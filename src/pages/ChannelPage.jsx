import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Film } from 'lucide-react';
import { mockVideos } from '../services/mockData.js';
import { VideoGrid } from '../features/video-feed/index.js';
import { CommunityTab } from '../features/community/index.js';
import NotificationBellMenu from '../components/common/NotificationBell/NotificationBellMenu.jsx';
import { formatSubscribers } from '../utils/formatNumber.js';
import { useApp } from '../store/AppContext.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import './ChannelPage.css';

function ChannelPage() {
  const { channelId } = useParams();
  const {
    currentUser,
    subscribedChannels = [],
    toggleSubscribe,
    showToast,
    userVideos = [],
    mockVideos: appMockVideos = mockVideos,
  } = useApp();
  const [activeTab, setActiveTab] = useState('videos');

  const isMyChannel = channelId === currentUser?.id || channelId === 'my-channel';
  const allVideos = [...appMockVideos, ...userVideos];
  const channelVideos = allVideos.filter(
    (v) => v.channel?.id === channelId || (isMyChannel && (v.channel?.id === currentUser?.id || v.channel?.id === 'my-channel'))
  );
  const channel = isMyChannel ? currentUser : channelVideos[0]?.channel;

  if (!channel) {
    return <NotFoundPage message="This channel isn't available or may have been removed." />;
  }

  const isSubscribed = subscribedChannels.includes(channel.name);
  const subscriberCount = (channel.subscribers || 0) + (isSubscribed ? 1 : 0);

  const handleSubscribe = () => {
    toggleSubscribe(channel.name);
    showToast(
      isSubscribed ? `Unsubscribed from ${channel.name}` : `Subscribed to ${channel.name}`,
      'info'
    );
  };

  return (
    <div className="channel-page animate-fadeIn">
      {/* Banner */}
      <div
        className="channel-banner"
        style={
          channel.banner
            ? {
                backgroundImage: `url(${channel.banner})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : {}
        }
      >
        <div className="channel-banner__gradient" />
      </div>

      {/* Channel Header */}
      <div className="channel-header">
        <img src={channel.avatar} alt={channel.name} className="channel-avatar" />
        <div className="channel-meta">
          <div className="channel-name-row">
            <h1 className="channel-name">{channel.name}</h1>
            {channel.verified && (
              <CheckCircle2 size={20} className="channel-verified" />
            )}
          </div>
          <div className="channel-stats">
            <span>{channel.handle || `@${channel.name.toLowerCase().replace(/\s+/g, '')}`}</span>
            <span>•</span>
            <span>{formatSubscribers(subscriberCount)}</span>
            <span>•</span>
            <span>{channelVideos.length} videos</span>
          </div>
          <p className="channel-bio">
            {channel.bio || `Official channel of ${channel.name} on OnePlay.`}
          </p>
        </div>

        <div className="channel-actions-group">
          {isMyChannel ? (
            <button
              type="button"
              className="channel-subscribe-btn"
              style={{ background: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)' }}
              onClick={() => window.location.href = '/studio'}
            >
              Customize channel
            </button>
          ) : (
            <>
              <button
                className={`channel-subscribe-btn ${isSubscribed ? 'channel-subscribe-btn--active' : ''}`}
                onClick={handleSubscribe}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
              {isSubscribed && (
                <NotificationBellMenu channelName={channel.name} />
              )}
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="channel-tabs">
        <button
          className={`channel-tab ${activeTab === 'videos' ? 'channel-tab--active' : ''}`}
          onClick={() => setActiveTab('videos')}
        >
          Videos
        </button>
        <button
          className={`channel-tab ${activeTab === 'community' ? 'channel-tab--active' : ''}`}
          onClick={() => setActiveTab('community')}
        >
          Community
        </button>
        <button
          className={`channel-tab ${activeTab === 'about' ? 'channel-tab--active' : ''}`}
          onClick={() => setActiveTab('about')}
        >
          About
        </button>
      </div>

      {/* Tab Content */}
      <div className="channel-content">
        {activeTab === 'videos' && (
          channelVideos.length > 0 ? (
            <VideoGrid videos={channelVideos} />
          ) : (
            <div className="channel-empty">
              <Film size={44} opacity={0.4} />
              <p>No uploaded videos yet.</p>
            </div>
          )
        )}

        {activeTab === 'community' && (
          <CommunityTab channel={channel} isMyChannel={isMyChannel} />
        )}

        {activeTab === 'about' && (
          <div className="channel-about-box">
            <h3>Description</h3>
            <p>Welcome to {channel.name}! Enjoy top tier video streams on OnePlay.</p>
            <h3>Stats</h3>
            <p>Joined 2026 • 2,400,000 Total Views</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ChannelPage;
