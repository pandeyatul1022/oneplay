import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlaySquare, Bell } from 'lucide-react';
import { useApp } from '../store/AppContext.jsx';
import { mockVideos } from '../services/mockData.js';
import { VideoGrid } from '../features/video-feed/index.js';
import './SubscriptionsPage.css';

function SubscriptionsPage() {
  const { subscribedChannels = [], userVideos = [] } = useApp();
  const navigate = useNavigate();
  const [selectedChannel, setSelectedChannel] = useState('all');

  const allVideos = [...userVideos, ...mockVideos];

  // Extract unique subscribed channel objects
  const channelList = subscribedChannels.map((name) => {
    const videoWithChannel = allVideos.find((v) => v.channel.name === name);
    return {
      name,
      avatar:
        videoWithChannel?.channel.avatar ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      id: videoWithChannel?.channel.id || 'ch_default',
    };
  });

  // Filter videos belonging to subscribed channels
  let subsVideos = allVideos.filter((v) => subscribedChannels.includes(v.channel.name));

  if (selectedChannel !== 'all') {
    subsVideos = subsVideos.filter((v) => v.channel.name === selectedChannel);
  }

  return (
    <div className="subs-page animate-fadeIn">
      <div className="subs-header">
        <h1 className="subs-title">Subscriptions</h1>
      </div>

      {subscribedChannels.length === 0 ? (
        <div className="subs-empty">
          <PlaySquare size={64} opacity={0.3} color="var(--color-primary)" />
          <h3>Don't miss new videos</h3>
          <p>
            Subscribe to your favorite creators to see their latest videos, streams, and updates
            right here.
          </p>
          <button
            type="button"
            className="subs-browse-btn"
            onClick={() => navigate('/')}
          >
            Explore Videos
          </button>
        </div>
      ) : (
        <>
          {/* Subscribed Channels Avatar Bar */}
          <div className="subs-channels-row">
            <button
              type="button"
              className="subs-channel-bubble"
              onClick={() => setSelectedChannel('all')}
            >
              <div
                className={`subs-channel-avatar-wrapper ${
                  selectedChannel === 'all' ? 'subs-channel-avatar-wrapper--active' : ''
                }`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--color-bg-secondary)',
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-primary)' }}>
                  ALL
                </span>
              </div>
              <span className="subs-channel-name">All</span>
            </button>

            {channelList.map((ch) => (
              <button
                key={ch.name}
                type="button"
                className="subs-channel-bubble"
                onClick={() =>
                  setSelectedChannel(selectedChannel === ch.name ? 'all' : ch.name)
                }
              >
                <div
                  className={`subs-channel-avatar-wrapper ${
                    selectedChannel === ch.name ? 'subs-channel-avatar-wrapper--active' : ''
                  }`}
                >
                  <img src={ch.avatar} alt={ch.name} className="subs-channel-avatar" />
                  <span className="subs-channel-dot" />
                </div>
                <span className="subs-channel-name">{ch.name}</span>
              </button>
            ))}
          </div>

          {/* Video Feed */}
          {subsVideos.length === 0 ? (
            <div className="subs-empty" style={{ padding: '40px 0' }}>
              <p>No new videos from this creator yet.</p>
            </div>
          ) : (
            <VideoGrid videos={subsVideos} />
          )}
        </>
      )}
    </div>
  );
}

export default SubscriptionsPage;

