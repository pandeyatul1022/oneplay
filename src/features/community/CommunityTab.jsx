import { useState, useEffect } from 'react';
import {
  ThumbsUp,
  MessageSquare,
  Share2,
  BarChart2,
  Image as ImageIcon,
  CheckCircle2,
  X,
  Plus,
  Send,
  Check
} from 'lucide-react';
import {
  getChannelCommunityPosts,
  createCommunityPost,
  voteCommunityPoll,
  toggleLikeCommunityPost,
  getUserVotes,
  getLikedPostIds
} from '../../services/communityData.js';
import { formatTimeAgo } from '../../utils/formatTime.js';
import { useApp } from '../../store/AppContext.jsx';
import './CommunityTab.css';

export default function CommunityTab({ channel, isMyChannel = false }) {
  const { showToast, currentUser } = useApp();
  const [posts, setPosts] = useState([]);
  const [userVotes, setUserVotes] = useState({});
  const [likedPostIds, setLikedPostIds] = useState(new Set());

  // Create post state
  const [postText, setPostText] = useState('');
  const [showPollEditor, setShowPollEditor] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [showImageInput, setShowImageInput] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = () => {
    const channelPosts = getChannelCommunityPosts(channel.name || channel.id);
    setPosts(channelPosts);
    setUserVotes(getUserVotes());
    setLikedPostIds(new Set(getLikedPostIds()));
  };

  useEffect(() => {
    loadData();
  }, [channel.id, channel.name]);

  const handleVote = (postId, optionId) => {
    const res = voteCommunityPoll(postId, optionId);
    if (res.success) {
      loadData();
      showToast('Vote submitted!', 'success');
    } else if (res.message) {
      showToast(res.message, 'info');
    }
  };

  const handleLike = (postId) => {
    const res = toggleLikeCommunityPost(postId);
    if (res.success) {
      loadData();
    }
  };

  const handleShare = (post) => {
    navigator.clipboard?.writeText?.(window.location.href);
    showToast('Community post link copied to clipboard!', 'success');
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handleRemovePollOption = (index) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const handlePollOptionChange = (index, value) => {
    const updated = [...pollOptions];
    updated[index] = value;
    setPollOptions(updated);
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!postText.trim() && !imageUrl.trim() && !pollQuestion.trim()) return;

    let pollData = null;
    if (showPollEditor && pollQuestion.trim()) {
      const validOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
      if (validOptions.length < 2) {
        showToast('Please provide at least 2 options for your poll', 'error');
        return;
      }
      pollData = {
        question: pollQuestion.trim(),
        options: validOptions,
      };
    }

    setIsSubmitting(true);
    createCommunityPost({
      channelId: channel.id || 'my-channel',
      channelName: channel.name || currentUser?.name || 'My Channel',
      channelAvatar:
        channel.avatar ||
        currentUser?.avatar ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      text: postText,
      imageUrl: showImageInput && imageUrl.trim() ? imageUrl.trim() : null,
      poll: pollData,
    });

    // Reset form
    setPostText('');
    setShowPollEditor(false);
    setPollQuestion('');
    setPollOptions(['', '']);
    setShowImageInput(false);
    setImageUrl('');
    setIsSubmitting(false);

    loadData();
    showToast('Community post published!', 'success');
  };

  return (
    <div className="community-tab animate-fadeIn">
      {/* Create Post Box (Channel Owner or demo posting) */}
      <div className="community-create-card">
        <div className="community-create-header">
          <img
            src={
              currentUser?.avatar ||
              'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'
            }
            alt="Current User"
            className="community-create-avatar"
          />
          <div className="community-create-input-wrapper">
            <textarea
              className="community-create-textarea"
              placeholder={`Post an update or poll to ${channel.name || 'your community'}...`}
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              rows={postText.length > 60 || showPollEditor || showImageInput ? 3 : 2}
            />
          </div>
        </div>

        {/* Optional Poll Editor */}
        {showPollEditor && (
          <div className="community-poll-editor animate-fadeIn">
            <div className="community-poll-editor__title-row">
              <span className="community-poll-editor__heading">Create a community poll</span>
              <button
                type="button"
                className="community-poll-editor__close"
                onClick={() => setShowPollEditor(false)}
                title="Remove poll"
              >
                <X size={16} />
              </button>
            </div>
            <input
              type="text"
              className="community-poll-input"
              placeholder="Ask your community a question..."
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
            />
            <div className="community-poll-options-inputs">
              {pollOptions.map((opt, idx) => (
                <div key={idx} className="community-poll-option-row">
                  <input
                    type="text"
                    className="community-poll-option-input"
                    placeholder={`Option ${idx + 1}`}
                    value={opt}
                    onChange={(e) => handlePollOptionChange(idx, e.target.value)}
                  />
                  {pollOptions.length > 2 && (
                    <button
                      type="button"
                      className="community-poll-option-remove"
                      onClick={() => handleRemovePollOption(idx)}
                      title="Remove option"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {pollOptions.length < 5 && (
              <button
                type="button"
                className="community-poll-add-option-btn"
                onClick={handleAddPollOption}
              >
                <Plus size={14} /> Add option
              </button>
            )}
          </div>
        )}

        {/* Optional Image URL Input */}
        {showImageInput && (
          <div className="community-image-input-row animate-fadeIn">
            <input
              type="url"
              className="community-image-input"
              placeholder="Paste direct image URL (e.g. https://...)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <button
              type="button"
              className="community-poll-editor__close"
              onClick={() => {
                setShowImageInput(false);
                setImageUrl('');
              }}
              title="Remove image"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Action Toolbar */}
        <div className="community-create-toolbar">
          <div className="community-create-tools">
            <button
              type="button"
              className={`community-tool-btn ${showPollEditor ? 'community-tool-btn--active' : ''}`}
              onClick={() => setShowPollEditor(!showPollEditor)}
              title="Create a Poll"
            >
              <BarChart2 size={16} />
              <span>Poll</span>
            </button>
            <button
              type="button"
              className={`community-tool-btn ${showImageInput ? 'community-tool-btn--active' : ''}`}
              onClick={() => setShowImageInput(!showImageInput)}
              title="Attach Image"
            >
              <ImageIcon size={16} />
              <span>Image</span>
            </button>
          </div>

          <button
            type="button"
            className="community-post-btn"
            disabled={(!postText.trim() && !imageUrl.trim() && !pollQuestion.trim()) || isSubmitting}
            onClick={handleCreatePost}
          >
            <Send size={14} />
            <span>Post</span>
          </button>
        </div>
      </div>

      {/* Community Posts Feed */}
      <div className="community-feed">
        {posts.length === 0 ? (
          <div className="community-empty">
            <BarChart2 size={48} className="community-empty-icon" />
            <h3>No community posts yet</h3>
            <p>Posts, polls, and updates from {channel.name} will appear right here.</p>
          </div>
        ) : (
          posts.map((post) => {
            const isLiked = likedPostIds.has(post.id);
            const userVotedOptionId = userVotes[post.id];
            const hasVoted = Boolean(userVotedOptionId);

            return (
              <article key={post.id} className="community-post-card animate-fadeIn">
                {/* Author Info */}
                <div className="community-post-header">
                  <img
                    src={post.channelAvatar || channel.avatar}
                    alt={post.channelName}
                    className="community-post-avatar"
                  />
                  <div className="community-post-meta">
                    <div className="community-post-author-row">
                      <span className="community-post-author">{post.channelName}</span>
                      {post.verified && (
                        <CheckCircle2 size={15} className="community-post-verified" />
                      )}
                      <span className="community-post-dot">•</span>
                      <time className="community-post-time">
                        {formatTimeAgo(post.createdAt)}
                      </time>
                    </div>
                  </div>
                </div>

                {/* Text Content */}
                {post.text && <p className="community-post-text">{post.text}</p>}

                {/* Optional Image */}
                {post.imageUrl && (
                  <div className="community-post-image-box">
                    <img
                      src={post.imageUrl}
                      alt="Community update visual"
                      className="community-post-image"
                      loading="lazy"
                    />
                  </div>
                )}

                {/* Interactive Poll Section */}
                {post.poll && (
                  <div className="community-poll-card">
                    {post.poll.question && (
                      <h4 className="community-poll-question">{post.poll.question}</h4>
                    )}
                    <div className="community-poll-options">
                      {post.poll.options.map((option) => {
                        const isSelected = userVotedOptionId === option.id;
                        const total = post.poll.totalVotes || 0;
                        const percentage =
                          total > 0 ? Math.round((option.votes / total) * 100) : 0;

                        if (hasVoted) {
                          // Display Poll Result Bar
                          return (
                            <div
                              key={option.id}
                              className={`community-poll-result-bar ${
                                isSelected ? 'community-poll-result-bar--selected' : ''
                              }`}
                            >
                              <div
                                className="community-poll-bar-fill"
                                style={{ width: `${percentage}%` }}
                              />
                              <div className="community-poll-bar-content">
                                <span className="community-poll-bar-text">
                                  {isSelected && <Check size={14} className="community-poll-check" />}
                                  {option.text}
                                </span>
                                <span className="community-poll-bar-pct">{percentage}%</span>
                              </div>
                            </div>
                          );
                        }

                        // Display Interactive Vote Button
                        return (
                          <button
                            key={option.id}
                            type="button"
                            className="community-poll-vote-btn"
                            onClick={() => handleVote(post.id, option.id)}
                          >
                            <span>{option.text}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="community-poll-footer-meta">
                      <span>{(post.poll.totalVotes || 0).toLocaleString()} votes</span>
                      <span>•</span>
                      <span>{hasVoted ? 'You voted' : 'Click an option to vote'}</span>
                    </div>
                  </div>
                )}

                {/* Post Footer Actions */}
                <div className="community-post-actions">
                  <button
                    type="button"
                    className={`community-action-btn ${
                      isLiked ? 'community-action-btn--active' : ''
                    }`}
                    onClick={() => handleLike(post.id)}
                    title={isLiked ? 'Unlike' : 'Like'}
                  >
                    <ThumbsUp size={16} fill={isLiked ? 'currentColor' : 'none'} />
                    <span>{post.likes || 0}</span>
                  </button>

                  <button
                    type="button"
                    className="community-action-btn"
                    title="View comments"
                  >
                    <MessageSquare size={16} />
                    <span>{post.commentsCount || 0}</span>
                  </button>

                  <button
                    type="button"
                    className="community-action-btn"
                    onClick={() => handleShare(post)}
                    title="Share post"
                  >
                    <Share2 size={16} />
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}

